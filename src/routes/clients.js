const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const clientController = require('../controllers/clientController');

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
    query('is_active').optional().isBoolean(),
    query('client_type').optional().isIn(['business', 'government', 'individual'])
  ],
  handleValidationErrors,
  clientController.getAllClients
);

router.get('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  clientController.getClientById
);

router.get('/:id/stats',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  clientController.getClientStats
);

router.post('/',
  [
    body('name').notEmpty().trim(),
    body('company_name').optional().trim(),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().trim(),
    body('address').optional().trim(),
    body('city').optional().trim(),
    body('postal_code').optional().trim(),
    body('country').optional().trim(),
    body('vat_number').optional().matches(/^[A-Z]{2}[A-Z0-9]+$/),
    body('kvk_number').optional().trim(),
    body('payment_terms').optional().isInt({ min: 0, max: 365 }),
    body('default_hourly_rate').optional().isFloat({ min: 0 }),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('notes').optional().trim(),
    body('client_type').optional().isIn(['business', 'government', 'individual'])
  ],
  handleValidationErrors,
  clientController.createClient
);

router.put('/:id',
  [
    param('id').isUUID(),
    body('name').optional().notEmpty().trim(),
    body('company_name').optional().trim(),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().trim(),
    body('address').optional().trim(),
    body('city').optional().trim(),
    body('postal_code').optional().trim(),
    body('country').optional().trim(),
    body('vat_number').optional().matches(/^[A-Z]{2}[A-Z0-9]+$/),
    body('kvk_number').optional().trim(),
    body('payment_terms').optional().isInt({ min: 0, max: 365 }),
    body('default_hourly_rate').optional().isFloat({ min: 0 }),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('notes').optional().trim(),
    body('client_type').optional().isIn(['business', 'government', 'individual']),
    body('is_active').optional().isBoolean()
  ],
  handleValidationErrors,
  clientController.updateClient
);

router.delete('/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  clientController.deleteClient
);

router.post('/validate-vat',
  [
    body('vat_number').notEmpty().trim()
  ],
  handleValidationErrors,
  clientController.validateVATNumber
);

module.exports = router;