const { VATReturn, Invoice, Expense, Setting } = require('../models');
const { Op, sequelize } = require('sequelize');
const moment = require('moment');

const vatController = {
  async calculateVATReturn(req, res) {
    try {
      const { year, quarter } = req.body;

      if (!year || !quarter || quarter < 1 || quarter > 4) {
        return res.status(400).json({ 
          error: 'Valid year and quarter (1-4) are required' 
        });
      }

      const periodStart = moment(`${year}-${(quarter - 1) * 3 + 1}-01`, 'YYYY-M-DD');
      const periodEnd = periodStart.clone().add(3, 'months').subtract(1, 'day');

      // Check if VAT return already exists
      const existingReturn = await VATReturn.findOne({
        where: { period_year: year, period_quarter: quarter }
      });

      if (existingReturn && existingReturn.status !== 'draft') {
        return res.status(400).json({ 
          error: 'VAT return for this period already exists and cannot be recalculated' 
        });
      }

      // Calculate sales (output VAT)
      const salesData = await Invoice.findAll({
        where: {
          status: 'paid',
          invoice_date: {
            [Op.between]: [periodStart.format('YYYY-MM-DD'), periodEnd.format('YYYY-MM-DD')]
          }
        },
        attributes: [
          [sequelize.fn('SUM', sequelize.col('subtotal')), 'total_sales_excl_vat'],
          [sequelize.fn('SUM', sequelize.col('vat_amount')), 'total_sales_vat']
        ],
        raw: true
      });

      // Calculate purchases (input VAT)
      const purchasesData = await Expense.findAll({
        where: {
          date: {
            [Op.between]: [periodStart.format('YYYY-MM-DD'), periodEnd.format('YYYY-MM-DD')]
          },
          tax_deductible: true
        },
        attributes: [
          [sequelize.fn('SUM', sequelize.col('amount_excl_vat')), 'total_purchases_excl_vat'],
          [sequelize.fn('SUM', sequelize.col('vat_amount')), 'total_purchases_vat']
        ],
        raw: true
      });

      const totalSalesExclVat = parseFloat(salesData[0]?.total_sales_excl_vat || 0);
      const totalSalesVat = parseFloat(salesData[0]?.total_sales_vat || 0);
      const totalPurchasesExclVat = parseFloat(purchasesData[0]?.total_purchases_excl_vat || 0);
      const totalPurchasesVat = parseFloat(purchasesData[0]?.total_purchases_vat || 0);

      // Check KOR (small business scheme) eligibility
      const korThreshold = await Setting.findByKey('kor_threshold') || 20000;
      const annualTurnover = await calculateAnnualTurnover(year);
      const korSchemeApplied = annualTurnover <= korThreshold;

      let vatDue = 0;
      let vatReclaim = 0;
      let netVatDue = 0;

      if (!korSchemeApplied) {
        vatDue = totalSalesVat;
        vatReclaim = totalPurchasesVat;
        netVatDue = vatDue - vatReclaim;
      }

      // Calculate due date (one month after quarter end)
      const dueDate = periodEnd.clone().add(1, 'month').endOf('month');

      const vatReturnData = {
        period_year: year,
        period_quarter: quarter,
        period_start: periodStart.format('YYYY-MM-DD'),
        period_end: periodEnd.format('YYYY-MM-DD'),
        total_sales_excl_vat: totalSalesExclVat,
        total_sales_vat: totalSalesVat,
        total_purchases_excl_vat: totalPurchasesExclVat,
        total_purchases_vat: totalPurchasesVat,
        vat_due: vatDue,
        vat_reclaim: vatReclaim,
        net_vat_due: netVatDue,
        due_date: dueDate.format('YYYY-MM-DD'),
        kor_scheme_applied: korSchemeApplied,
        status: 'calculated'
      };

      let vatReturn;
      if (existingReturn) {
        await existingReturn.update(vatReturnData);
        vatReturn = existingReturn;
      } else {
        vatReturn = await VATReturn.create(vatReturnData);
      }

      res.json({
        vat_return: vatReturn,
        summary: {
          period: `Q${quarter} ${year}`,
          kor_scheme_applied: korSchemeApplied,
          annual_turnover: annualTurnover,
          sales_summary: {
            total_excl_vat: totalSalesExclVat,
            vat_amount: totalSalesVat,
            total_incl_vat: totalSalesExclVat + totalSalesVat
          },
          purchases_summary: {
            total_excl_vat: totalPurchasesExclVat,
            vat_amount: totalPurchasesVat,
            total_incl_vat: totalPurchasesExclVat + totalPurchasesVat
          },
          vat_summary: {
            output_vat: vatDue,
            input_vat: vatReclaim,
            net_vat_due: netVatDue,
            due_date: dueDate.format('DD MMMM YYYY')
          }
        }
      });
    } catch (error) {
      console.error('Error calculating VAT return:', error);
      res.status(500).json({ error: 'Failed to calculate VAT return' });
    }
  },

  async getAllVATReturns(req, res) {
    try {
      const { year } = req.query;
      const where = {};

      if (year) where.period_year = parseInt(year);

      const vatReturns = await VATReturn.findAll({
        where,
        order: [['period_year', 'DESC'], ['period_quarter', 'DESC']]
      });

      res.json(vatReturns);
    } catch (error) {
      console.error('Error fetching VAT returns:', error);
      res.status(500).json({ error: 'Failed to fetch VAT returns' });
    }
  },

  async getVATReturnById(req, res) {
    try {
      const { id } = req.params;
      
      const vatReturn = await VATReturn.findByPk(id);
      if (!vatReturn) {
        return res.status(404).json({ error: 'VAT return not found' });
      }

      // Get detailed breakdown
      const invoices = await Invoice.findAll({
        where: {
          status: 'paid',
          invoice_date: {
            [Op.between]: [vatReturn.period_start, vatReturn.period_end]
          }
        },
        attributes: ['invoice_number', 'invoice_date', 'subtotal', 'vat_amount', 'total_amount'],
        order: [['invoice_date', 'ASC']]
      });

      const expenses = await Expense.findAll({
        where: {
          date: {
            [Op.between]: [vatReturn.period_start, vatReturn.period_end]
          },
          tax_deductible: true
        },
        attributes: ['description', 'date', 'amount_excl_vat', 'vat_amount', 'total_amount', 'category'],
        order: [['date', 'ASC']]
      });

      res.json({
        vat_return: vatReturn,
        breakdown: {
          invoices,
          expenses
        }
      });
    } catch (error) {
      console.error('Error fetching VAT return:', error);
      res.status(500).json({ error: 'Failed to fetch VAT return' });
    }
  },

  async updateVATReturn(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const vatReturn = await VATReturn.findByPk(id);
      if (!vatReturn) {
        return res.status(404).json({ error: 'VAT return not found' });
      }

      if (vatReturn.status === 'submitted') {
        return res.status(400).json({ 
          error: 'Cannot update submitted VAT return' 
        });
      }

      if (updates.status === 'submitted' && !updates.submission_date) {
        updates.submission_date = new Date();
      }

      await vatReturn.update(updates);
      res.json(vatReturn);
    } catch (error) {
      console.error('Error updating VAT return:', error);
      res.status(500).json({ error: 'Failed to update VAT return' });
    }
  },

  async generateSBRXML(req, res) {
    try {
      const { id } = req.params;
      
      const vatReturn = await VATReturn.findByPk(id);
      if (!vatReturn) {
        return res.status(404).json({ error: 'VAT return not found' });
      }

      const businessDetails = await getBusinessDetails();
      const sbrXml = generateSBRFormat(vatReturn, businessDetails);

      // Save XML to file
      const fs = require('fs').promises;
      const path = require('path');
      const fileName = `vat-return-${vatReturn.period_year}-Q${vatReturn.period_quarter}.xml`;
      const filePath = path.join(__dirname, '../../exports', fileName);

      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, sbrXml, 'utf8');

      await vatReturn.update({ sbr_xml_path: filePath });

      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(sbrXml);
    } catch (error) {
      console.error('Error generating SBR XML:', error);
      res.status(500).json({ error: 'Failed to generate SBR XML' });
    }
  },

  async getVATOverview(req, res) {
    try {
      const currentYear = moment().year();
      
      const [
        currentYearReturns,
        totalVatPaid,
        totalVatReclaimed,
        upcomingDeadlines
      ] = await Promise.all([
        VATReturn.findAll({
          where: { period_year: currentYear },
          order: [['period_quarter', 'ASC']]
        }),

        VATReturn.sum('net_vat_due', {
          where: {
            period_year: currentYear,
            net_vat_due: { [Op.gt]: 0 }
          }
        }),

        VATReturn.sum('net_vat_due', {
          where: {
            period_year: currentYear,
            net_vat_due: { [Op.lt]: 0 }
          }
        }),

        VATReturn.findAll({
          where: {
            status: { [Op.in]: ['calculated', 'draft'] },
            due_date: { [Op.gte]: moment().format('YYYY-MM-DD') }
          },
          order: [['due_date', 'ASC']],
          limit: 5
        })
      ]);

      const overview = {
        current_year: currentYear,
        returns_filed: currentYearReturns.filter(r => r.status === 'submitted').length,
        total_quarters: 4,
        vat_paid: Math.abs(totalVatPaid || 0),
        vat_reclaimed: Math.abs(totalVatReclaimed || 0),
        net_position: (totalVatPaid || 0) + (totalVatReclaimed || 0),
        quarterly_returns: currentYearReturns,
        upcoming_deadlines: upcomingDeadlines
      };

      res.json(overview);
    } catch (error) {
      console.error('Error fetching VAT overview:', error);
      res.status(500).json({ error: 'Failed to fetch VAT overview' });
    }
  },

  async checkKORStatus(req, res) {
    try {
      const { year = moment().year() } = req.query;
      
      const annualTurnover = await calculateAnnualTurnover(year);
      const korThreshold = await Setting.findByKey('kor_threshold') || 20000;
      
      const isEligible = annualTurnover <= korThreshold;
      const remainingCapacity = Math.max(0, korThreshold - annualTurnover);

      res.json({
        year: parseInt(year),
        annual_turnover: annualTurnover,
        kor_threshold: korThreshold,
        is_eligible: isEligible,
        remaining_capacity: remainingCapacity,
        status: isEligible ? 'eligible' : 'exceeded',
        message: isEligible 
          ? `You are eligible for KOR scheme. Remaining capacity: €${remainingCapacity}`
          : `KOR threshold exceeded by €${annualTurnover - korThreshold}`
      });
    } catch (error) {
      console.error('Error checking KOR status:', error);
      res.status(500).json({ error: 'Failed to check KOR status' });
    }
  }
};

async function calculateAnnualTurnover(year) {
  const result = await Invoice.sum('subtotal', {
    where: {
      status: 'paid',
      invoice_date: {
        [Op.between]: [`${year}-01-01`, `${year}-12-31`]
      }
    }
  });

  return parseFloat(result || 0);
}

async function getBusinessDetails() {
  return {
    name: process.env.BUSINESS_NAME || 'Avyaan SAP Consulting',
    kvk: process.env.BUSINESS_KVK || '',
    vat_id: process.env.BUSINESS_VAT_ID || '',
    address: process.env.BUSINESS_ADDRESS || '',
    city: process.env.BUSINESS_CITY || '',
    postal_code: process.env.BUSINESS_POSTAL_CODE || '',
    country: process.env.BUSINESS_COUNTRY || 'Netherlands'
  };
}

function generateSBRFormat(vatReturn, businessDetails) {
  // Simplified SBR XML structure for Dutch VAT returns
  // In production, this would need to conform to the exact Dutch Taxonomy specification
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<xbrl xmlns="http://www.xbrl.org/2003/instance"
      xmlns:nl-cd="http://www.taxonomie.nl/sbr/core/domain"
      xmlns:nl-vat="http://www.taxonomie.nl/sbr/vat">
  
  <context id="CurrentPeriod">
    <entity>
      <identifier scheme="http://www.belastingdienst.nl">${businessDetails.vat_id}</identifier>
    </entity>
    <period>
      <startDate>${vatReturn.period_start}</startDate>
      <endDate>${vatReturn.period_end}</endDate>
    </period>
  </context>

  <!-- Sales (Output VAT) -->
  <nl-vat:TotalSalesExclVAT contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.total_sales_excl_vat}
  </nl-vat:TotalSalesExclVAT>
  
  <nl-vat:TotalSalesVAT contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.total_sales_vat}
  </nl-vat:TotalSalesVAT>

  <!-- Purchases (Input VAT) -->
  <nl-vat:TotalPurchasesExclVAT contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.total_purchases_excl_vat}
  </nl-vat:TotalPurchasesExclVAT>
  
  <nl-vat:TotalPurchasesVAT contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.total_purchases_vat}
  </nl-vat:TotalPurchasesVAT>

  <!-- VAT Calculation -->
  <nl-vat:VATDue contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.vat_due}
  </nl-vat:VATDue>
  
  <nl-vat:VATReclaim contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.vat_reclaim}
  </nl-vat:VATReclaim>
  
  <nl-vat:NetVATDue contextRef="CurrentPeriod" decimals="2" unitRef="EUR">
    ${vatReturn.net_vat_due}
  </nl-vat:NetVATDue>

  <!-- KOR Scheme -->
  <nl-vat:KORSchemeApplied contextRef="CurrentPeriod">
    ${vatReturn.kor_scheme_applied}
  </nl-vat:KORSchemeApplied>

  <unit id="EUR">
    <measure>iso4217:EUR</measure>
  </unit>

</xbrl>`;

  return xml;
}

module.exports = vatController;