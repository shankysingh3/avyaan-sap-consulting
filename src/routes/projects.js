const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const projectController = require('../controllers/projectController');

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
    query('search').optional().trim(),
    query('client_id').optional().isUUID(),
    query('status').optional().isIn(['planning', 'active', 'on_hold', 'completed', 'cancelled']),
    query('project_type').optional().isIn(['hourly', 'fixed_price', 'retainer']),
    query('is_active').optional().isBoolean()
  ],
  handleValidationErrors,
  projectController.getAllProjects
);

router.get('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  projectController.getProjectById
);

router.get('/:id/timesheets',
  [
    param('id').isUUID(),
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601(),
    query('billable').optional().isBoolean(),
    query('invoiced').optional().isBoolean()
  ],
  handleValidationErrors,
  projectController.getProjectTimesheets
);

router.get('/:id/profitability',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  projectController.getProjectProfitability
);

router.post('/',
  [
    body('client_id').isUUID(),
    body('name').notEmpty().trim(),
    body('description').optional().trim(),
    body('project_type').optional().isIn(['hourly', 'fixed_price', 'retainer']),
    body('status').optional().isIn(['planning', 'active', 'on_hold', 'completed', 'cancelled']),
    body('start_date').optional().isISO8601(),
    body('end_date').optional().isISO8601(),
    body('budget_hours').optional().isFloat({ min: 0 }),
    body('budget_amount').optional().isFloat({ min: 0 }),
    body('hourly_rate').optional().isFloat({ min: 0 }),
    body('travel_rate').optional().isFloat({ min: 0 }),
    body('remote_rate').optional().isFloat({ min: 0 }),
    body('onsite_rate').optional().isFloat({ min: 0 }),
    body('billing_cycle').optional().isIn(['weekly', 'bi_weekly', 'monthly', 'milestone', 'project_end']),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('vat_rate').optional().isFloat({ min: 0, max: 100 }),
    body('requires_approval').optional().isBoolean(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  projectController.createProject
);

router.put('/:id',
  [
    param('id').isUUID(),
    body('client_id').optional().isUUID(),
    body('name').optional().notEmpty().trim(),
    body('description').optional().trim(),
    body('project_type').optional().isIn(['hourly', 'fixed_price', 'retainer']),
    body('status').optional().isIn(['planning', 'active', 'on_hold', 'completed', 'cancelled']),
    body('start_date').optional().isISO8601(),
    body('end_date').optional().isISO8601(),
    body('budget_hours').optional().isFloat({ min: 0 }),
    body('budget_amount').optional().isFloat({ min: 0 }),
    body('hourly_rate').optional().isFloat({ min: 0 }),
    body('travel_rate').optional().isFloat({ min: 0 }),
    body('remote_rate').optional().isFloat({ min: 0 }),
    body('onsite_rate').optional().isFloat({ min: 0 }),
    body('billing_cycle').optional().isIn(['weekly', 'bi_weekly', 'monthly', 'milestone', 'project_end']),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('vat_rate').optional().isFloat({ min: 0, max: 100 }),
    body('requires_approval').optional().isBoolean(),
    body('notes').optional().trim(),
    body('is_active').optional().isBoolean()
  ],
  handleValidationErrors,
  projectController.updateProject
);

router.delete('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  projectController.deleteProject
);

module.exports = router;