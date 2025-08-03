const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const expenseController = require('../controllers/expenseController');

const router = express.Router();

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Get all expenses
router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('project_id').optional().isUUID(),
    query('category').optional().isIn([
      'office_supplies', 'software', 'hardware', 'travel', 'meals', 
      'accommodation', 'training', 'marketing', 'utilities', 
      'insurance', 'legal', 'accounting', 'other'
    ]),
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601(),
    query('billable').optional().isBoolean(),
    query('tax_deductible').optional().isBoolean(),
    query('reconciled').optional().isBoolean()
  ],
  handleValidationErrors,
  expenseController.getAllExpenses
);

// Get expense summary
router.get('/summary',
  [
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601(),
    query('project_id').optional().isUUID()
  ],
  handleValidationErrors,
  expenseController.getExpenseSummary
);

// Get expense categories
router.get('/categories',
  expenseController.getExpenseCategories
);

// Get specific expense
router.get('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  expenseController.getExpenseById
);

// Get expense receipt
router.get('/:id/receipt',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  expenseController.getReceipt
);

// Create new expense
router.post('/',
  [
    body('project_id').optional().isUUID(),
    body('date').isISO8601(),
    body('description').notEmpty().trim(),
    body('category').isIn([
      'office_supplies', 'software', 'hardware', 'travel', 'meals', 
      'accommodation', 'training', 'marketing', 'utilities', 
      'insurance', 'legal', 'accounting', 'other'
    ]),
    body('vendor').optional().trim(),
    body('vendor_invoice_number').optional().trim(),
    body('amount_excl_vat').isFloat({ min: 0 }),
    body('vat_rate').optional().isFloat({ min: 0, max: 100 }),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('payment_method').optional().isIn(['bank_transfer', 'credit_card', 'cash', 'ideal']),
    body('billable').optional().isBoolean(),
    body('tax_deductible').optional().isBoolean(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  expenseController.createExpense
);

// Update expense
router.put('/:id',
  [
    param('id').isUUID(),
    body('project_id').optional().isUUID(),
    body('date').optional().isISO8601(),
    body('description').optional().notEmpty().trim(),
    body('category').optional().isIn([
      'office_supplies', 'software', 'hardware', 'travel', 'meals', 
      'accommodation', 'training', 'marketing', 'utilities', 
      'insurance', 'legal', 'accounting', 'other'
    ]),
    body('vendor').optional().trim(),
    body('vendor_invoice_number').optional().trim(),
    body('amount_excl_vat').optional().isFloat({ min: 0 }),
    body('vat_rate').optional().isFloat({ min: 0, max: 100 }),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('payment_method').optional().isIn(['bank_transfer', 'credit_card', 'cash', 'ideal']),
    body('billable').optional().isBoolean(),
    body('tax_deductible').optional().isBoolean(),
    body('reconciled').optional().isBoolean(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  expenseController.updateExpense
);

// Delete expense
router.delete('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  expenseController.deleteExpense
);

// Upload receipt
router.post('/:id/receipt',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  expenseController.upload.single('receipt'),
  expenseController.uploadReceipt
);

// Create expense with receipt upload
router.post('/with-receipt',
  expenseController.upload.single('receipt'),
  [
    body('expenseData').custom((value) => {
      try {
        const data = JSON.parse(value);
        return true;
      } catch (error) {
        throw new Error('Invalid JSON in expenseData');
      }
    })
  ],
  handleValidationErrors,
  expenseController.createExpenseWithReceipt
);

module.exports = router;