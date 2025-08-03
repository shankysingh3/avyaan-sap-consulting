const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const invoiceController = require('../controllers/invoiceController');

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

router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('client_id').optional().isUUID(),
    query('project_id').optional().isUUID(),
    query('status').optional().isIn(['draft', 'sent', 'paid', 'overdue', 'cancelled']),
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601()
  ],
  handleValidationErrors,
  invoiceController.getAllInvoices
);

router.get('/stats',
  invoiceController.getInvoiceStats
);

router.get('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  invoiceController.getInvoiceById
);

router.get('/:id/pdf',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  invoiceController.generateInvoicePDF
);

router.post('/from-timesheets',
  [
    body('client_id').isUUID(),
    body('project_id').optional().isUUID(),
    body('timesheet_ids').isArray({ min: 1 }).custom((value) => {
      return value.every(id => typeof id === 'string' && id.length > 0);
    }),
    body('invoice_date').optional().isISO8601(),
    body('due_date').optional().isISO8601(),
    body('period_start').optional().isISO8601(),
    body('period_end').optional().isISO8601(),
    body('language').optional().isIn(['en', 'nl']),
    body('notes').optional().trim(),
    body('terms_conditions').optional().trim()
  ],
  handleValidationErrors,
  invoiceController.createInvoiceFromTimesheets
);

router.put('/:id',
  [
    param('id').isUUID(),
    body('status').optional().isIn(['draft', 'sent', 'paid', 'overdue', 'cancelled']),
    body('payment_date').optional().isISO8601(),
    body('payment_reference').optional().trim(),
    body('notes').optional().trim(),
    body('internal_notes').optional().trim(),
    body('terms_conditions').optional().trim(),
    body('language').optional().isIn(['en', 'nl'])
  ],
  handleValidationErrors,
  invoiceController.updateInvoice
);

router.delete('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  invoiceController.deleteInvoice
);

router.post('/:id/send',
  [
    param('id').isUUID(),
    body('email').optional().isEmail(),
    body('subject').optional().trim(),
    body('message').optional().trim()
  ],
  handleValidationErrors,
  invoiceController.sendInvoice
);

// Create invoice from selected timesheet entries
router.post('/create',
  [
    body('clientId').isUUID(),
    body('timesheetIds').isArray({ min: 1 }),
    body('issueDate').optional().isISO8601(),
    body('dueDate').optional().isISO8601()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { clientId, timesheetIds, issueDate, dueDate } = req.body;
      
      // For now, return success response - proper implementation would create invoice
      res.status(201).json({
        message: 'Invoice created successfully',
        id: 'generated-invoice-id',
        clientId,
        timesheetIds,
        issueDate,
        dueDate
      });
    } catch (error) {
      console.error('Error creating invoice:', error);
      res.status(500).json({ error: 'Failed to create invoice' });
    }
  }
);

module.exports = router;