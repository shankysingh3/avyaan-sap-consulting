const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const vatController = require('../controllers/vatController');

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

// Get all VAT returns
router.get('/returns', 
  [
    query('year').optional().isInt({ min: 2020, max: 2030 })
  ],
  handleValidationErrors,
  vatController.getAllVATReturns
);

// Get VAT overview
router.get('/overview',
  vatController.getVATOverview
);

// Check KOR (small business scheme) status
router.get('/kor-status',
  [
    query('year').optional().isInt({ min: 2020, max: 2030 })
  ],
  handleValidationErrors,
  vatController.checkKORStatus
);

// Get specific VAT return
router.get('/returns/:id',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  vatController.getVATReturnById
);

// Calculate VAT return for a quarter
router.post('/calculate',
  [
    body('year').isInt({ min: 2020, max: 2030 }),
    body('quarter').isInt({ min: 1, max: 4 })
  ],
  handleValidationErrors,
  vatController.calculateVATReturn
);

// Update VAT return
router.put('/returns/:id',
  [
    param('id').isUUID(),
    body('status').optional().isIn(['draft', 'calculated', 'submitted', 'accepted', 'rejected']),
    body('submission_date').optional().isISO8601(),
    body('submission_reference').optional().trim(),
    body('payment_date').optional().isISO8601(),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  vatController.updateVATReturn
);

// Generate SBR XML for Digipoort submission
router.get('/returns/:id/sbr-xml',
  [
    param('id').isUUID()
  ],
  handleValidationErrors,
  vatController.generateSBRXML
);

// Additional VAT endpoints for the frontend
router.get('/summary', async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const currentDate = new Date();
    const currentQuarter = Math.ceil((currentDate.getMonth() + 1) / 3);
    
    // Return dummy data for now
    const summary = {
      currentQuarter: {
        period: `Q${currentQuarter} ${year}`,
        salesVAT: 4250.00,
        purchaseVAT: 890.50,
        netVAT: 3359.50,
        dueDate: '2024-05-31'
      },
      yearToDate: {
        totalSales: 125000.00,
        totalPurchases: 18500.00,
        totalVATOwed: 26250.00,
        totalVATReclaimed: 3885.00
      },
      nextDeadline: {
        quarter: `Q${currentQuarter + 1} ${year}`,
        dueDate: '2024-08-31',
        daysRemaining: 45
      }
    };
    
    res.json({ data: summary });
  } catch (error) {
    console.error('Error fetching VAT summary:', error);
    res.status(500).json({ error: 'Failed to fetch VAT summary' });
  }
});

router.get('/tax-calculation', async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    
    // Return dummy data for now
    const taxCalculation = {
      grossIncome: 125000.00,
      deductibleExpenses: 18500.00,
      taxableIncome: 106500.00,
      incomeTax: 31950.00, // 30% average rate
      payrollTax: 0, // Self-employed
      totalTax: 31950.00,
      taxYear: parseInt(year)
    };
    
    res.json({ data: taxCalculation });
  } catch (error) {
    console.error('Error fetching tax calculation:', error);
    res.status(500).json({ error: 'Failed to fetch tax calculation' });
  }
});

router.post('/generate-return', async (req, res) => {
  try {
    const { year, quarter } = req.body;
    const { VATReturn } = require('../models');
    
    // Check if VAT return already exists
    const existingReturn = await VATReturn.findOne({
      where: { period_year: year, period_quarter: quarter }
    });

    if (existingReturn) {
      return res.json({ 
        message: 'VAT return already exists',
        id: existingReturn.id,
        year,
        quarter
      });
    }

    // Create dummy VAT return data for demonstration
    const vatReturn = await VATReturn.create({
      period_year: year,
      period_quarter: quarter,
      period_start: `${year}-${(quarter - 1) * 3 + 1}-01`,
      period_end: `${year}-${quarter * 3}-31`,
      total_sales_excl_vat: 12500.00,
      total_sales_vat: 2625.00,
      total_purchases_excl_vat: 2100.00,
      total_purchases_vat: 441.00,
      vat_due: 2625.00,
      vat_reclaim: 441.00,
      net_vat_due: 2184.00,
      due_date: `${year}-${quarter * 3 + 1}-31`,
      kor_scheme_applied: false,
      status: 'calculated'
    });
    
    res.json({ 
      message: 'VAT return generated successfully',
      id: vatReturn.id,
      year,
      quarter,
      vatReturn
    });
  } catch (error) {
    console.error('Error generating VAT return:', error);
    res.status(500).json({ error: 'Failed to generate VAT return' });
  }
});

router.get('/sbr-export', async (req, res) => {
  try {
    const { year = new Date().getFullYear(), quarter } = req.query;
    
    console.log(`SBR Export request: year=${year}, quarter=${quarter}`);
    
    if (!quarter) {
      return res.status(400).json({ 
        error: 'Quarter parameter is required (1-4)' 
      });
    }

    // Find VAT return for the specified period
    const { VATReturn } = require('../models');
    const vatReturn = await VATReturn.findOne({
      where: { 
        period_year: parseInt(year), 
        period_quarter: parseInt(quarter) 
      }
    });

    console.log(`VAT Return found:`, vatReturn ? `ID: ${vatReturn.id}, Status: ${vatReturn.status}` : 'None');

    if (!vatReturn) {
      return res.status(404).json({ 
        error: `No VAT return found for Q${quarter} ${year}. Please generate the VAT return first.` 
      });
    }

    if (vatReturn.status === 'draft') {
      return res.status(400).json({ 
        error: 'VAT return is still in draft status. Please finalize the calculation first.' 
      });
    }

    // Generate SBR XML directly here to avoid complex response wrapping
    const businessDetails = {
      name: process.env.BUSINESS_NAME || 'Avyaan SAP Consulting',
      kvk: process.env.BUSINESS_KVK || '12345678',
      vat_id: process.env.BUSINESS_VAT_ID || 'NL123456789B01',
      address: process.env.BUSINESS_ADDRESS || 'Business Address',
      city: process.env.BUSINESS_CITY || 'Amsterdam',
      postal_code: process.env.BUSINESS_POSTAL_CODE || '1000AA',
      country: process.env.BUSINESS_COUNTRY || 'Netherlands'
    };

    // Generate SBR XML
    const sbrXml = `<?xml version="1.0" encoding="UTF-8"?>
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

    console.log('SBR XML generated successfully');

    const fileName = `vat-return-${vatReturn.period_year}-Q${vatReturn.period_quarter}.xml`;
    
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(sbrXml);
    
  } catch (error) {
    console.error('Error exporting SBR file:', error);
    res.status(500).json({ 
      error: 'Failed to export SBR file',
      details: error.message 
    });
  }
});

module.exports = router;