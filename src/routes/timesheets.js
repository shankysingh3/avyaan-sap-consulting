const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const timesheetController = require('../controllers/timesheetController');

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
    query('project_id').optional().isUUID(),
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601(),
    query('billable').optional().isBoolean(),
    query('invoiced').optional().isBoolean()
  ],
  handleValidationErrors,
  timesheetController.getAllTimesheets
);

router.get('/summary',
  [
    query('start_date').optional().isISO8601(),
    query('end_date').optional().isISO8601(),
    query('project_id').optional().isUUID()
  ],
  handleValidationErrors,
  timesheetController.getTimesheetSummary
);

router.get('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  timesheetController.getTimesheetById
);

router.post('/',
  [
    body('project_id').isUUID(),
    body('date').isISO8601(),
    body('hours').isFloat({ min: 0, max: 24 }),
    body('task_description').notEmpty().trim(),
    body('hourly_rate').isFloat({ min: 0 }),
    body('start_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('end_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('work_type').optional().isIn([
      'consulting', 'development', 'analysis', 'training', 'support', 'travel', 'meeting'
    ]),
    body('location_type').optional().isIn(['remote', 'onsite', 'travel']),
    body('billable').optional().isBoolean(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  timesheetController.createTimesheet
);

router.put('/:id',
  [
    param('id').isUUID(),
    body('project_id').optional().isUUID(),
    body('date').optional().isISO8601(),
    body('hours').optional().isFloat({ min: 0, max: 24 }),
    body('task_description').optional().notEmpty().trim(),
    body('hourly_rate').optional().isFloat({ min: 0 }),
    body('start_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('end_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('work_type').optional().isIn([
      'consulting', 'development', 'analysis', 'training', 'support', 'travel', 'meeting'
    ]),
    body('location_type').optional().isIn(['remote', 'onsite', 'travel']),
    body('billable').optional().isBoolean(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  timesheetController.updateTimesheet
);

router.delete('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  timesheetController.deleteTimesheet
);

router.post('/:id/approve',
  [
    param('id').isUUID(),
    body('approved_by').optional().notEmpty().trim()
  ],
  handleValidationErrors,
  timesheetController.approveTimesheet
);

router.post('/timer/start',
  [
    body('project_id').isUUID(),
    body('task_description').notEmpty().trim(),
    body('work_type').optional().isIn([
      'consulting', 'development', 'analysis', 'training', 'support', 'travel', 'meeting'
    ]),
    body('location_type').optional().isIn(['remote', 'onsite', 'travel'])
  ],
  handleValidationErrors,
  timesheetController.startTimer
);

router.put('/timer/:id/stop',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  timesheetController.stopTimer
);

module.exports = router;