const { Expense, Project, Client } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const expenseController = {
  async getAllExpenses(req, res) {
    try {
      const { 
        page = 1, 
        limit = 50, 
        project_id, 
        category, 
        start_date, 
        end_date, 
        billable, 
        tax_deductible,
        reconciled 
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      if (project_id) where.project_id = project_id;
      if (category) where.category = category;
      if (billable !== undefined) where.billable = billable === 'true';
      if (tax_deductible !== undefined) where.tax_deductible = tax_deductible === 'true';
      if (reconciled !== undefined) where.reconciled = reconciled === 'true';
      
      if (start_date && end_date) {
        where.date = {
          [Op.between]: [start_date, end_date]
        };
      } else if (start_date) {
        where.date = { [Op.gte]: start_date };
      } else if (end_date) {
        where.date = { [Op.lte]: end_date };
      }

      const expenses = await Expense.findAndCountAll({
        where,
        include: [
          {
            model: Project,
            as: 'project',
            required: false,
            include: [
              {
                model: Client,
                as: 'client',
                attributes: ['id', 'name', 'company_name']
              }
            ]
          }
        ],
        order: [['date', 'DESC'], ['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        expenses: expenses.rows,
        total: expenses.count,
        page: parseInt(page),
        totalPages: Math.ceil(expenses.count / limit)
      });
    } catch (error) {
      console.error('Error fetching expenses:', error);
      res.status(500).json({ error: 'Failed to fetch expenses' });
    }
  },

  async getExpenseById(req, res) {
    try {
      const { id } = req.params;
      
      const expense = await Expense.findByPk(id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      res.json(expense);
    } catch (error) {
      console.error('Error fetching expense:', error);
      res.status(500).json({ error: 'Failed to fetch expense' });
    }
  },

  async createExpense(req, res) {
    try {
      const {
        project_id,
        date,
        description,
        category,
        vendor,
        vendor_invoice_number,
        amount_excl_vat,
        vat_rate = 21.00,
        currency = 'EUR',
        payment_method = 'bank_transfer',
        billable = false,
        tax_deductible = true,
        notes
      } = req.body;

      if (!date || !description || !category || !amount_excl_vat) {
        return res.status(400).json({ 
          error: 'Missing required fields: date, description, category, amount_excl_vat' 
        });
      }

      if (project_id) {
        const project = await Project.findByPk(project_id);
        if (!project) {
          return res.status(404).json({ error: 'Project not found' });
        }
      }

      const expense = await Expense.create({
        project_id: project_id || null,
        date,
        description,
        category,
        vendor,
        vendor_invoice_number,
        amount_excl_vat: parseFloat(amount_excl_vat),
        vat_rate: parseFloat(vat_rate),
        currency,
        payment_method,
        billable,
        tax_deductible,
        notes
      });

      const expenseWithProject = await Expense.findByPk(expense.id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      res.status(201).json(expenseWithProject);
    } catch (error) {
      console.error('Error creating expense:', error);
      res.status(500).json({ error: 'Failed to create expense' });
    }
  },

  async updateExpense(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const expense = await Expense.findByPk(id);
      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      if (expense.invoiced) {
        return res.status(400).json({ 
          error: 'Cannot update expense that has been invoiced' 
        });
      }

      await expense.update(updates);

      const updatedExpense = await Expense.findByPk(id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      res.json(updatedExpense);
    } catch (error) {
      console.error('Error updating expense:', error);
      res.status(500).json({ error: 'Failed to update expense' });
    }
  },

  async deleteExpense(req, res) {
    try {
      const { id } = req.params;
      
      const expense = await Expense.findByPk(id);
      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      if (expense.invoiced) {
        return res.status(400).json({ 
          error: 'Cannot delete expense that has been invoiced' 
        });
      }

      // Delete receipt file if exists
      if (expense.receipt_path) {
        try {
          await fs.unlink(expense.receipt_path);
        } catch (error) {
          console.log('Receipt file not found or already deleted');
        }
      }

      await expense.destroy();
      res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
      console.error('Error deleting expense:', error);
      res.status(500).json({ error: 'Failed to delete expense' });
    }
  },

  async uploadReceipt(req, res) {
    try {
      const { id } = req.params;
      
      const expense = await Expense.findByPk(id);
      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Process and save the receipt image
      const fileName = `receipt-${id}-${Date.now()}.jpg`;
      const filePath = path.join(__dirname, '../../uploads/receipts', fileName);

      // Ensure directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });

      // Process image: resize, optimize, and convert to JPEG
      await sharp(req.file.buffer)
        .resize(1200, 1600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(filePath);

      // Delete old receipt if exists
      if (expense.receipt_path) {
        try {
          await fs.unlink(expense.receipt_path);
        } catch (error) {
          console.log('Old receipt file not found');
        }
      }

      // Update expense with receipt path
      await expense.update({ receipt_path: filePath });

      res.json({ 
        message: 'Receipt uploaded successfully',
        receipt_path: filePath,
        file_name: fileName
      });
    } catch (error) {
      console.error('Error uploading receipt:', error);
      res.status(500).json({ error: 'Failed to upload receipt' });
    }
  },

  async getReceipt(req, res) {
    try {
      const { id } = req.params;
      
      const expense = await Expense.findByPk(id);
      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      if (!expense.receipt_path) {
        return res.status(404).json({ error: 'No receipt found for this expense' });
      }

      // Check if file exists
      try {
        await fs.access(expense.receipt_path);
      } catch (error) {
        return res.status(404).json({ error: 'Receipt file not found' });
      }

      const fileName = path.basename(expense.receipt_path);
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
      res.sendFile(path.resolve(expense.receipt_path));
    } catch (error) {
      console.error('Error serving receipt:', error);
      res.status(500).json({ error: 'Failed to serve receipt' });
    }
  },

  async getExpenseSummary(req, res) {
    try {
      const { 
        start_date = moment().startOf('month').format('YYYY-MM-DD'),
        end_date = moment().endOf('month').format('YYYY-MM-DD'),
        project_id
      } = req.query;

      const where = {
        date: {
          [Op.between]: [start_date, end_date]
        }
      };

      if (project_id) where.project_id = project_id;

      const expenses = await Expense.findAll({
        where,
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client',
                attributes: ['id', 'name', 'company_name']
              }
            ]
          }
        ]
      });

      const summary = {
        total_amount: 0,
        total_vat: 0,
        total_excl_vat: 0,
        billable_amount: 0,
        tax_deductible_amount: 0,
        by_category: {},
        by_project: {},
        by_payment_method: {}
      };

      expenses.forEach(expense => {
        const amount = parseFloat(expense.total_amount);
        const vatAmount = parseFloat(expense.vat_amount);
        const exclVatAmount = parseFloat(expense.amount_excl_vat);

        summary.total_amount += amount;
        summary.total_vat += vatAmount;
        summary.total_excl_vat += exclVatAmount;

        if (expense.billable) {
          summary.billable_amount += amount;
        }

        if (expense.tax_deductible) {
          summary.tax_deductible_amount += amount;
        }

        // By category
        if (!summary.by_category[expense.category]) {
          summary.by_category[expense.category] = { 
            amount: 0, 
            count: 0,
            vat_amount: 0
          };
        }
        summary.by_category[expense.category].amount += amount;
        summary.by_category[expense.category].vat_amount += vatAmount;
        summary.by_category[expense.category].count++;

        // By project
        if (expense.project) {
          const projectKey = expense.project.name;
          if (!summary.by_project[projectKey]) {
            summary.by_project[projectKey] = {
              amount: 0,
              count: 0,
              client: expense.project.client?.name || 'No Client'
            };
          }
          summary.by_project[projectKey].amount += amount;
          summary.by_project[projectKey].count++;
        } else {
          if (!summary.by_project['No Project']) {
            summary.by_project['No Project'] = { amount: 0, count: 0, client: 'N/A' };
          }
          summary.by_project['No Project'].amount += amount;
          summary.by_project['No Project'].count++;
        }

        // By payment method
        if (!summary.by_payment_method[expense.payment_method]) {
          summary.by_payment_method[expense.payment_method] = { amount: 0, count: 0 };
        }
        summary.by_payment_method[expense.payment_method].amount += amount;
        summary.by_payment_method[expense.payment_method].count++;
      });

      res.json({
        summary,
        period: { start_date, end_date },
        total_expenses: expenses.length
      });
    } catch (error) {
      console.error('Error generating expense summary:', error);
      res.status(500).json({ error: 'Failed to generate expense summary' });
    }
  },

  async getExpenseCategories(req, res) {
    try {
      const categories = [
        { value: 'office_supplies', label: 'Office Supplies', tax_deductible: true },
        { value: 'software', label: 'Software & Subscriptions', tax_deductible: true },
        { value: 'hardware', label: 'Hardware & Equipment', tax_deductible: true },
        { value: 'travel', label: 'Travel & Transportation', tax_deductible: true },
        { value: 'meals', label: 'Meals & Entertainment', tax_deductible: true },
        { value: 'accommodation', label: 'Accommodation', tax_deductible: true },
        { value: 'training', label: 'Training & Education', tax_deductible: true },
        { value: 'marketing', label: 'Marketing & Advertising', tax_deductible: true },
        { value: 'utilities', label: 'Utilities & Communications', tax_deductible: true },
        { value: 'insurance', label: 'Insurance', tax_deductible: true },
        { value: 'legal', label: 'Legal & Professional', tax_deductible: true },
        { value: 'accounting', label: 'Accounting & Bookkeeping', tax_deductible: true },
        { value: 'other', label: 'Other', tax_deductible: true }
      ];

      res.json(categories);
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      res.status(500).json({ error: 'Failed to fetch expense categories' });
    }
  },

  async createExpenseWithReceipt(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No receipt file uploaded' });
      }

      if (!req.body.expenseData) {
        return res.status(400).json({ error: 'No expense data provided' });
      }

      const expenseData = JSON.parse(req.body.expenseData);
      
      // Calculate VAT amount
      const vatAmount = expenseData.vat_amount || 0;
      const totalAmount = parseFloat(expenseData.amount) + vatAmount;

      // Create expense
      const expense = await Expense.create({
        project_id: expenseData.project_id || null,
        date: expenseData.date,
        description: expenseData.description,
        category: expenseData.category || 'other',
        vendor: expenseData.merchant,
        amount_excl_vat: parseFloat(expenseData.amount),
        vat_rate: expenseData.vat_rate || 0,
        vat_amount: vatAmount,
        total_amount: totalAmount,
        currency: expenseData.currency || 'EUR',
        payment_method: expenseData.payment_method || 'bank_transfer',
        billable: expenseData.billable || false,
        tax_deductible: true,
        is_reimbursable: expenseData.is_reimbursable || false
      });

      // Process and save the receipt
      const fileName = `receipt-${expense.id}-${Date.now()}.jpg`;
      const filePath = path.join(__dirname, '../../uploads/receipts', fileName);

      // Ensure directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });

      // Process image
      await sharp(req.file.buffer)
        .resize(1200, 1600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(filePath);

      // Update expense with receipt path
      await expense.update({ receipt_path: filePath });

      res.status(201).json({
        message: 'Expense created with receipt successfully',
        expense: expense,
        receipt_path: filePath
      });
    } catch (error) {
      console.error('Error creating expense with receipt:', error);
      res.status(500).json({ error: 'Failed to create expense with receipt' });
    }
  }
};

// Configure multer for receipt upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'));
    }
  }
});

expenseController.upload = upload;

module.exports = expenseController;