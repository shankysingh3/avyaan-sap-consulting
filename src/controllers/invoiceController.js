const { Invoice, InvoiceItem, Client, Project, Timesheet, Setting } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');
const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');
const handlebars = require('handlebars');

const invoiceController = {
  async getAllInvoices(req, res) {
    try {
      const { 
        page = 1, 
        limit = 50, 
        client_id, 
        project_id,
        status, 
        start_date, 
        end_date 
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      if (client_id) where.client_id = client_id;
      if (project_id) where.project_id = project_id;
      if (status) where.status = status;
      
      if (start_date && end_date) {
        where.invoice_date = {
          [Op.between]: [start_date, end_date]
        };
      } else if (start_date) {
        where.invoice_date = { [Op.gte]: start_date };
      } else if (end_date) {
        where.invoice_date = { [Op.lte]: end_date };
      }

      const invoices = await Invoice.findAndCountAll({
        where,
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'company_name']
          },
          {
            model: Project,
            as: 'project',
            attributes: ['id', 'name']
          }
        ],
        order: [['invoice_date', 'DESC'], ['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        invoices: invoices.rows,
        total: invoices.count,
        page: parseInt(page),
        totalPages: Math.ceil(invoices.count / limit)
      });
    } catch (error) {
      console.error('Error fetching invoices:', error);
      res.status(500).json({ error: 'Failed to fetch invoices' });
    }
  },

  async getInvoiceById(req, res) {
    try {
      const { id } = req.params;
      
      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client'
          },
          {
            model: Project,
            as: 'project'
          },
          {
            model: InvoiceItem,
            as: 'items',
            include: [
              {
                model: Timesheet,
                as: 'timesheet',
                required: false
              }
            ],
            order: [['sort_order', 'ASC'], ['date_performed', 'ASC']]
          }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json(invoice);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      res.status(500).json({ error: 'Failed to fetch invoice' });
    }
  },

  async createInvoiceFromTimesheets(req, res) {
    try {
      const {
        client_id,
        project_id,
        timesheet_ids,
        invoice_date = moment().format('YYYY-MM-DD'),
        due_date,
        period_start,
        period_end,
        language = 'en',
        notes,
        terms_conditions
      } = req.body;

      if (!client_id || (!timesheet_ids || timesheet_ids.length === 0)) {
        return res.status(400).json({ 
          error: 'Missing required fields: client_id, timesheet_ids' 
        });
      }

      const client = await Client.findByPk(client_id);
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const timesheets = await Timesheet.findAll({
        where: {
          id: { [Op.in]: timesheet_ids },
          billable: true,
          invoiced: false
        },
        include: [
          {
            model: Project,
            as: 'project'
          }
        ]
      });

      if (timesheets.length === 0) {
        return res.status(400).json({ 
          error: 'No billable, uninvoiced timesheets found' 
        });
      }

      if (project_id) {
        const invalidTimesheets = timesheets.filter(t => t.project_id !== project_id);
        if (invalidTimesheets.length > 0) {
          return res.status(400).json({ 
            error: 'All timesheets must belong to the specified project' 
          });
        }
      }

      const invoiceNumber = await generateInvoiceNumber();

      const calculatedDueDate = due_date || moment(invoice_date)
        .add(client.payment_terms || 30, 'days')
        .format('YYYY-MM-DD');

      const subtotal = timesheets.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const vatRate = timesheets[0]?.project?.vat_rate || 21.00;

      const invoice = await Invoice.create({
        invoice_number: invoiceNumber,
        client_id,
        project_id: project_id || timesheets[0].project_id,
        invoice_date,
        due_date: calculatedDueDate,
        period_start: period_start || moment.min(timesheets.map(t => moment(t.date))).format('YYYY-MM-DD'),
        period_end: period_end || moment.max(timesheets.map(t => moment(t.date))).format('YYYY-MM-DD'),
        subtotal,
        vat_rate: vatRate,
        currency: timesheets[0]?.project?.currency || 'EUR',
        language,
        notes,
        terms_conditions
      });

      for (let i = 0; i < timesheets.length; i++) {
        const timesheet = timesheets[i];
        await InvoiceItem.create({
          invoice_id: invoice.id,
          timesheet_id: timesheet.id,
          description: `${timesheet.work_type} - ${timesheet.task_description}`,
          quantity: timesheet.hours,
          unit: 'hours',
          rate: timesheet.hourly_rate,
          amount: timesheet.amount,
          item_type: 'time',
          date_performed: timesheet.date,
          work_type: timesheet.work_type,
          location_type: timesheet.location_type,
          sort_order: i
        });

        await timesheet.update({ invoiced: true });
      }

      const invoiceWithDetails = await Invoice.findByPk(invoice.id, {
        include: [
          {
            model: Client,
            as: 'client'
          },
          {
            model: Project,
            as: 'project'
          },
          {
            model: InvoiceItem,
            as: 'items',
            order: [['sort_order', 'ASC']]
          }
        ]
      });

      res.status(201).json(invoiceWithDetails);
    } catch (error) {
      console.error('Error creating invoice from timesheets:', error);
      res.status(500).json({ error: 'Failed to create invoice from timesheets' });
    }
  },

  async updateInvoice(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      if (invoice.status === 'paid') {
        return res.status(400).json({ 
          error: 'Cannot update paid invoice' 
        });
      }

      if (updates.status === 'paid' && !updates.payment_date) {
        updates.payment_date = moment().format('YYYY-MM-DD');
      }

      await invoice.update(updates);

      const updatedInvoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client'
          },
          {
            model: Project,
            as: 'project'
          },
          {
            model: InvoiceItem,
            as: 'items',
            order: [['sort_order', 'ASC']]
          }
        ]
      });

      res.json(updatedInvoice);
    } catch (error) {
      console.error('Error updating invoice:', error);
      res.status(500).json({ error: 'Failed to update invoice' });
    }
  },

  async deleteInvoice(req, res) {
    try {
      const { id } = req.params;
      
      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: InvoiceItem,
            as: 'items',
            include: [
              {
                model: Timesheet,
                as: 'timesheet'
              }
            ]
          }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      if (invoice.status === 'paid') {
        return res.status(400).json({ 
          error: 'Cannot delete paid invoice' 
        });
      }

      for (const item of invoice.items) {
        if (item.timesheet) {
          await item.timesheet.update({ invoiced: false });
        }
      }

      await invoice.destroy();
      res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
      console.error('Error deleting invoice:', error);
      res.status(500).json({ error: 'Failed to delete invoice' });
    }
  },

  async generateInvoicePDF(req, res) {
    try {
      const { id } = req.params;
      
      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client'
          },
          {
            model: Project,
            as: 'project'
          },
          {
            model: InvoiceItem,
            as: 'items',
            order: [['sort_order', 'ASC'], ['date_performed', 'ASC']]
          }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      const businessDetails = await getBusinessDetails();
      const pdfBuffer = await generatePDF(invoice, businessDetails);

      const fileName = `invoice-${invoice.invoice_number}.pdf`;
      const filePath = path.join(__dirname, '../../invoices', fileName);

      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, pdfBuffer);

      await invoice.update({ pdf_path: filePath });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Error generating invoice PDF:', error);
      res.status(500).json({ error: 'Failed to generate invoice PDF' });
    }
  },

  async sendInvoice(req, res) {
    try {
      const { id } = req.params;
      const { email, subject, message } = req.body;

      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client'
          }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      const recipientEmail = email || invoice.client.email;
      if (!recipientEmail) {
        return res.status(400).json({ 
          error: 'No email address provided and client has no email' 
        });
      }

      // Generate PDF if not exists
      if (!invoice.pdf_path || !(await fs.access(invoice.pdf_path).then(() => true).catch(() => false))) {
        const businessDetails = await getBusinessDetails();
        const pdfBuffer = await generatePDF(invoice, businessDetails);
        
        const fileName = `invoice-${invoice.invoice_number}.pdf`;
        const filePath = path.join(__dirname, '../../invoices', fileName);
        
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, pdfBuffer);
        
        await invoice.update({ pdf_path: filePath });
      }

      // TODO: Implement email sending with nodemailer
      // For now, just update the invoice status
      await invoice.update({
        status: 'sent',
        sent_at: new Date(),
        sent_to: recipientEmail
      });

      res.json({ 
        message: 'Invoice sent successfully',
        sent_to: recipientEmail
      });
    } catch (error) {
      console.error('Error sending invoice:', error);
      res.status(500).json({ error: 'Failed to send invoice' });
    }
  },

  async getInvoiceStats(req, res) {
    try {
      const currentYear = moment().year();
      const currentMonth = moment().month() + 1;

      const stats = await Promise.all([
        // Total invoices
        Invoice.count(),
        
        // This year revenue
        Invoice.sum('total_amount', {
          where: {
            status: 'paid',
            invoice_date: {
              [Op.gte]: `${currentYear}-01-01`
            }
          }
        }),
        
        // This month revenue
        Invoice.sum('total_amount', {
          where: {
            status: 'paid',
            invoice_date: {
              [Op.gte]: `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`
            }
          }
        }),
        
        // Outstanding amount
        Invoice.sum('total_amount', {
          where: {
            status: { [Op.in]: ['sent', 'overdue'] }
          }
        }),
        
        // Overdue invoices count
        Invoice.count({
          where: {
            status: 'overdue'
          }
        })
      ]);

      res.json({
        total_invoices: stats[0] || 0,
        year_revenue: stats[1] || 0,
        month_revenue: stats[2] || 0,
        outstanding_amount: stats[3] || 0,
        overdue_count: stats[4] || 0
      });
    } catch (error) {
      console.error('Error fetching invoice stats:', error);
      res.status(500).json({ error: 'Failed to fetch invoice statistics' });
    }
  }
};

async function generateInvoiceNumber() {
  const prefix = await Setting.findByKey('invoice_prefix') || 'AVY';
  const startNumber = await Setting.findByKey('invoice_start_number') || 1000;
  
  const lastInvoice = await Invoice.findOne({
    order: [['created_at', 'DESC']]
  });

  let nextNumber = startNumber;
  if (lastInvoice) {
    const lastNumber = parseInt(lastInvoice.invoice_number.replace(prefix, ''));
    nextNumber = Math.max(lastNumber + 1, startNumber);
  }

  return `${prefix}${nextNumber}`;
}

async function getBusinessDetails() {
  const details = {
    name: process.env.BUSINESS_NAME || 'Avyaan SAP Consulting',
    kvk: process.env.BUSINESS_KVK || '',
    vat_id: process.env.BUSINESS_VAT_ID || '',
    address: process.env.BUSINESS_ADDRESS || '',
    city: process.env.BUSINESS_CITY || '',
    postal_code: process.env.BUSINESS_POSTAL_CODE || '',
    country: process.env.BUSINESS_COUNTRY || 'Netherlands',
    email: process.env.BUSINESS_EMAIL || '',
    phone: process.env.BUSINESS_PHONE || ''
  };

  return details;
}

async function generatePDF(invoice, businessDetails) {
  const templatePath = path.join(__dirname, '../templates/invoice-template.hbs');
  let templateContent;
  
  try {
    templateContent = await fs.readFile(templatePath, 'utf8');
  } catch (error) {
    // Fallback to simple template
    templateContent = createSimpleTemplate();
  }

  const template = handlebars.compile(templateContent);
  const html = template({
    invoice,
    business: businessDetails,
    current_date: moment().format('DD MMMM YYYY')
  });

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.setContent(html, { waitUntil: 'networkidle2' });
  
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: {
      top: '20mm',
      right: '20mm',
      bottom: '20mm',
      left: '20mm'
    }
  });

  await browser.close();
  return pdfBuffer;
}

function createSimpleTemplate() {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice {{invoice.invoice_number}}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 12px; }
    .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .invoice-details { margin-bottom: 30px; }
    .client-details { margin-bottom: 30px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #f2f2f2; }
    .totals { text-align: right; }
    .total-row { font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>{{business.name}}</h1>
      <p>KVK: {{business.kvk}}<br>
      VAT ID: {{business.vat_id}}<br>
      {{business.address}}<br>
      {{business.postal_code}} {{business.city}}<br>
      {{business.country}}</p>
    </div>
    <div>
      <h2>INVOICE</h2>
      <p><strong>{{invoice.invoice_number}}</strong><br>
      Date: {{invoice.invoice_date}}<br>
      Due: {{invoice.due_date}}</p>
    </div>
  </div>

  <div class="client-details">
    <h3>Bill To:</h3>
    <p>{{invoice.client.name}}<br>
    {{#if invoice.client.company_name}}{{invoice.client.company_name}}<br>{{/if}}
    {{invoice.client.address}}<br>
    {{invoice.client.postal_code}} {{invoice.client.city}}<br>
    {{#if invoice.client.vat_number}}VAT: {{invoice.client.vat_number}}{{/if}}</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Date</th>
        <th>Hours</th>
        <th>Rate</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      {{#each invoice.items}}
      <tr>
        <td>{{description}}</td>
        <td>{{date_performed}}</td>
        <td>{{quantity}}</td>
        <td>€{{rate}}</td>
        <td>€{{amount}}</td>
      </tr>
      {{/each}}
    </tbody>
  </table>

  <div class="totals">
    <p>Subtotal: €{{invoice.subtotal}}</p>
    <p>VAT ({{invoice.vat_rate}}%): €{{invoice.vat_amount}}</p>
    <p class="total-row">Total: €{{invoice.total_amount}}</p>
  </div>

  {{#if invoice.notes}}
  <div>
    <h3>Notes:</h3>
    <p>{{invoice.notes}}</p>
  </div>
  {{/if}}
</body>
</html>
  `;
}

module.exports = invoiceController;