const moment = require('moment');

/**
 * Dutch VAT utility functions for Avyaan SAP Consulting
 */

// Dutch VAT rates
const VAT_RATES = {
  HIGH: 21.00,    // Standard rate for most services/goods
  LOW: 9.00,      // Reduced rate for specific goods (food, books, etc.)
  ZERO: 0.00      // Zero rate for exports, certain services
};

// KOR (Kleine Ondernemers Regeling) threshold
const KOR_THRESHOLD = 20000; // €20,000 annual turnover

/**
 * Calculate VAT amount based on amount excluding VAT and VAT rate
 */
function calculateVATAmount(amountExclVAT, vatRate) {
  if (!amountExclVAT || !vatRate) return 0;
  return (parseFloat(amountExclVAT) * parseFloat(vatRate) / 100);
}

/**
 * Calculate amount including VAT
 */
function calculateAmountInclVAT(amountExclVAT, vatRate) {
  const vatAmount = calculateVATAmount(amountExclVAT, vatRate);
  return parseFloat(amountExclVAT) + vatAmount;
}

/**
 * Calculate amount excluding VAT from amount including VAT
 */
function calculateAmountExclVAT(amountInclVAT, vatRate) {
  if (!amountInclVAT || !vatRate) return 0;
  return parseFloat(amountInclVAT) / (1 + parseFloat(vatRate) / 100);
}

/**
 * Validate Dutch VAT number format
 * Format: NL + 9 digits + B + 2 digits (e.g., NL123456789B01)
 */
function validateDutchVATNumber(vatNumber) {
  if (!vatNumber) return { valid: false, message: 'VAT number is required' };
  
  const cleanVAT = vatNumber.replace(/\s/g, '').toUpperCase();
  const dutchVATRegex = /^NL[0-9]{9}B[0-9]{2}$/;
  
  if (!dutchVATRegex.test(cleanVAT)) {
    return {
      valid: false,
      message: 'Invalid Dutch VAT number format. Should be NL + 9 digits + B + 2 digits (e.g., NL123456789B01)'
    };
  }

  // Extract the 9-digit part for checksum validation
  const digits = cleanVAT.substring(2, 11);
  
  // Dutch VAT number checksum validation
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(digits[i]) * (9 - i);
  }
  
  const remainder = sum % 11;
  const isValid = remainder >= 2; // Valid if remainder is 2 or more
  
  return {
    valid: isValid,
    message: isValid 
      ? 'Valid Dutch VAT number' 
      : 'Invalid Dutch VAT number checksum',
    formatted: cleanVAT
  };
}

/**
 * Get VAT quarter information for a given date
 */
function getVATQuarter(date) {
  const momentDate = moment(date);
  const month = momentDate.month() + 1; // moment months are 0-indexed
  const year = momentDate.year();
  
  let quarter, startDate, endDate;
  
  if (month >= 1 && month <= 3) {
    quarter = 1;
    startDate = moment(`${year}-01-01`);
    endDate = moment(`${year}-03-31`);
  } else if (month >= 4 && month <= 6) {
    quarter = 2;
    startDate = moment(`${year}-04-01`);
    endDate = moment(`${year}-06-30`);
  } else if (month >= 7 && month <= 9) {
    quarter = 3;
    startDate = moment(`${year}-07-01`);
    endDate = moment(`${year}-09-30`);
  } else {
    quarter = 4;
    startDate = moment(`${year}-10-01`);
    endDate = moment(`${year}-12-31`);
  }
  
  return {
    year,
    quarter,
    startDate: startDate.format('YYYY-MM-DD'),
    endDate: endDate.format('YYYY-MM-DD'),
    dueDate: endDate.clone().add(1, 'month').endOf('month').format('YYYY-MM-DD')
  };
}

/**
 * Get all VAT quarters for a given year
 */
function getVATQuartersForYear(year) {
  return [
    {
      quarter: 1,
      year,
      startDate: `${year}-01-01`,
      endDate: `${year}-03-31`,
      dueDate: `${year}-04-30`
    },
    {
      quarter: 2,
      year,
      startDate: `${year}-04-01`,
      endDate: `${year}-06-30`,
      dueDate: `${year}-07-31`
    },
    {
      quarter: 3,
      year,
      startDate: `${year}-07-01`,
      endDate: `${year}-09-30`,
      dueDate: `${year}-10-31`
    },
    {
      quarter: 4,
      year,
      startDate: `${year}-10-01`,
      endDate: `${year}-12-31`,
      dueDate: `${year + 1}-01-31`
    }
  ];
}

/**
 * Check if business is eligible for KOR (small business scheme)
 */
function checkKORElligibility(annualTurnover, threshold = KOR_THRESHOLD) {
  const isEligible = parseFloat(annualTurnover) <= threshold;
  const remainingCapacity = Math.max(0, threshold - parseFloat(annualTurnover));
  
  return {
    eligible: isEligible,
    threshold,
    annualTurnover: parseFloat(annualTurnover),
    remainingCapacity,
    message: isEligible 
      ? `Eligible for KOR scheme. Remaining capacity: €${remainingCapacity.toFixed(2)}`
      : `KOR threshold exceeded by €${(parseFloat(annualTurnover) - threshold).toFixed(2)}`
  };
}

/**
 * Get appropriate VAT rate based on service/product type
 */
function getVATRateForService(serviceType) {
  const serviceRates = {
    'consulting': VAT_RATES.HIGH,
    'software_development': VAT_RATES.HIGH,
    'training': VAT_RATES.HIGH,
    'support': VAT_RATES.HIGH,
    'analysis': VAT_RATES.HIGH,
    'export_services': VAT_RATES.ZERO, // Services to non-EU businesses
    'books_training_materials': VAT_RATES.LOW,
    'default': VAT_RATES.HIGH
  };
  
  return serviceRates[serviceType] || serviceRates.default;
}

/**
 * Format currency amount for Dutch locale
 */
function formatCurrency(amount, currency = 'EUR') {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Round amount to 2 decimal places (standard for financial calculations)
 */
function roundToTwoDecimals(amount) {
  return Math.round((parseFloat(amount) + Number.EPSILON) * 100) / 100;
}

/**
 * Generate VAT summary for a period
 */
function generateVATSummary(sales, purchases) {
  const totalSalesExclVAT = sales.reduce((sum, sale) => sum + parseFloat(sale.amount_excl_vat || 0), 0);
  const totalSalesVAT = sales.reduce((sum, sale) => sum + parseFloat(sale.vat_amount || 0), 0);
  
  const totalPurchasesExclVAT = purchases.reduce((sum, purchase) => sum + parseFloat(purchase.amount_excl_vat || 0), 0);
  const totalPurchasesVAT = purchases.reduce((sum, purchase) => sum + parseFloat(purchase.vat_amount || 0), 0);
  
  const netVATDue = totalSalesVAT - totalPurchasesVAT;
  
  return {
    sales: {
      totalExclVAT: roundToTwoDecimals(totalSalesExclVAT),
      totalVAT: roundToTwoDecimals(totalSalesVAT),
      totalInclVAT: roundToTwoDecimals(totalSalesExclVAT + totalSalesVAT)
    },
    purchases: {
      totalExclVAT: roundToTwoDecimals(totalPurchasesExclVAT),
      totalVAT: roundToTwoDecimals(totalPurchasesVAT),
      totalInclVAT: roundToTwoDecimals(totalPurchasesExclVAT + totalPurchasesVAT)
    },
    vat: {
      outputVAT: roundToTwoDecimals(totalSalesVAT),
      inputVAT: roundToTwoDecimals(totalPurchasesVAT),
      netVATDue: roundToTwoDecimals(netVATDue),
      status: netVATDue > 0 ? 'payment_due' : netVATDue < 0 ? 'refund_due' : 'no_payment'
    }
  };
}

module.exports = {
  VAT_RATES,
  KOR_THRESHOLD,
  calculateVATAmount,
  calculateAmountInclVAT,
  calculateAmountExclVAT,
  validateDutchVATNumber,
  getVATQuarter,
  getVATQuartersForYear,
  checkKORElligibility,
  getVATRateForService,
  formatCurrency,
  roundToTwoDecimals,
  generateVATSummary
};