import React, { useState, useEffect } from 'react';
import { 
  CurrencyEuroIcon, 
  DocumentArrowDownIcon,
  CalendarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface VATReturn {
  id: string;
  period: string;
  quarterYear: string;
  status: 'draft' | 'submitted' | 'processed' | 'overdue';
  salesVAT: number;
  purchaseVAT: number;
  netVAT: number;
  submissionDate?: string;
  dueDate: string;
  createdAt: string;
}

interface VATSummary {
  currentQuarter: {
    period: string;
    salesVAT: number;
    purchaseVAT: number;
    netVAT: number;
    dueDate: string;
  };
  yearToDate: {
    totalSales: number;
    totalPurchases: number;
    totalVATOwed: number;
    totalVATReclaimed: number;
  };
  nextDeadline: {
    quarter: string;
    dueDate: string;
    daysRemaining: number;
  };
}

interface TaxCalculation {
  grossIncome: number;
  deductibleExpenses: number;
  taxableIncome: number;
  incomeTax: number;
  payrollTax: number;
  totalTax: number;
  taxYear: number;
}

const DUTCH_VAT_RATES = [
  { label: 'Standard Rate (21%)', rate: 21, description: 'Most goods and services' },
  { label: 'Reduced Rate (9%)', rate: 9, description: 'Food, books, medicines, passenger transport' },
  { label: 'Zero Rate (0%)', rate: 0, description: 'Exports, international transport, certain services' }
];

const VATTax: React.FC = () => {
  const [vatReturns, setVatReturns] = useState<VATReturn[]>([]);
  const [vatSummary, setVatSummary] = useState<VATSummary | null>(null);
  const [taxCalculation, setTaxCalculation] = useState<TaxCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'vat' | 'income-tax'>('vat');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchData();
  }, [selectedYear]);

  const fetchData = async () => {
    try {
      const [vatResponse, summaryResponse, taxResponse] = await Promise.all([
        api.getVATReturns({ year: selectedYear }),
        api.getVATSummary({ year: selectedYear }),
        api.getTaxCalculation({ year: selectedYear })
      ]);
      
      setVatReturns((vatResponse as any).data || []);
      setVatSummary((summaryResponse as any).data || null);
      setTaxCalculation((taxResponse as any).data || null);
    } catch (error) {
      console.error('Failed to fetch VAT/Tax data:', error);
      // Set dummy data for demonstration
      const currentDate = new Date();
      const currentQuarter = Math.ceil((currentDate.getMonth() + 1) / 3);
      const dummyVatSummary: VATSummary = {
        currentQuarter: {
          period: `Q${currentQuarter} ${selectedYear}`,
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
          quarter: `Q${currentQuarter + 1} ${selectedYear}`,
          dueDate: '2024-08-31',
          daysRemaining: 45
        }
      };
      
      const dummyTaxCalculation: TaxCalculation = {
        grossIncome: 125000.00,
        deductibleExpenses: 18500.00,
        taxableIncome: 106500.00,
        incomeTax: 31950.00, // 30% average rate
        payrollTax: 0, // Self-employed
        totalTax: 31950.00,
        taxYear: selectedYear
      };

      setVatSummary(dummyVatSummary);
      setTaxCalculation(dummyTaxCalculation);
      setVatReturns([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const generateVATReturn = async () => {
    try {
      await api.generateVATReturn({
        year: selectedYear,
        quarter: Math.ceil((new Date().getMonth() + 1) / 3)
      });
      
      await fetchData();
      alert('VAT return generated successfully');
    } catch (error) {
      console.error('Failed to generate VAT return:', error);
      alert('Failed to generate VAT return');
    }
  };

  const downloadSBRFile = async () => {
    try {
      const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);
      const response = await api.downloadSBRFile({ 
        year: selectedYear,
        quarter: currentQuarter
      });
      
      // Create download link
      const blob = new Blob([response.data], { type: 'application/xml' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SBR_VAT_${selectedYear}_Q${currentQuarter}.xml`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download SBR file:', error);
      if (error.response?.status === 404) {
        alert(`No VAT return found for Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${selectedYear}. Please generate the VAT return first.`);
      } else if (error.response?.status === 400) {
        alert('VAT return is still in draft status. Please finalize the calculation first.');
      } else {
        alert('Failed to generate SBR file. Please try again.');
      }
    }
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '400px'
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '3px solid #e5e7eb',
          borderTop: '3px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: 'Inter, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      {/* Page Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{
            fontSize: '30px',
            fontWeight: '900',
            color: '#111827',
            marginBottom: '4px'
          }}>
            VAT & Tax Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Dutch VAT returns and income tax calculations
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              outline: 'none'
            }}
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button
            onClick={downloadSBRFile}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <DocumentArrowDownIcon style={{ height: '16px', width: '16px' }} />
            SBR Export
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <button
          onClick={() => setActiveTab('vat')}
          style={{
            padding: '12px 24px',
            borderBottom: `2px solid ${activeTab === 'vat' ? '#3b82f6' : 'transparent'}`,
            color: activeTab === 'vat' ? '#3b82f6' : '#6b7280',
            backgroundColor: 'transparent',
            border: 'none',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          VAT Returns
        </button>
        <button
          onClick={() => setActiveTab('income-tax')}
          style={{
            padding: '12px 24px',
            borderBottom: `2px solid ${activeTab === 'income-tax' ? '#3b82f6' : 'transparent'}`,
            color: activeTab === 'income-tax' ? '#3b82f6' : '#6b7280',
            backgroundColor: 'transparent',
            border: 'none',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Income Tax
        </button>
      </div>

      {activeTab === 'vat' && (
        <>
          {/* VAT Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <CurrencyEuroIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Current Quarter VAT
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {formatCurrency(vatSummary?.currentQuarter.netVAT || 0)}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {vatSummary?.currentQuarter.period} • Due: {vatSummary?.currentQuarter.dueDate}
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <ChartBarIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Year to Date
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {formatCurrency((vatSummary?.yearToDate.totalVATOwed || 0) - (vatSummary?.yearToDate.totalVATReclaimed || 0))}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                Owed: {formatCurrency(vatSummary?.yearToDate.totalVATOwed || 0)} • 
                Reclaimed: {formatCurrency(vatSummary?.yearToDate.totalVATReclaimed || 0)}
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <ClockIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Next Deadline
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {vatSummary?.nextDeadline.daysRemaining || 0} days
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {vatSummary?.nextDeadline.quarter} • {vatSummary?.nextDeadline.dueDate}
              </div>
            </div>
          </div>

          {/* VAT Deadline Alert */}
          {(vatSummary?.nextDeadline.daysRemaining || 0) <= 30 && (
            <div style={{
              backgroundColor: '#fefce8',
              border: '1px solid #fde047',
              borderRadius: '8px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ExclamationTriangleIcon style={{ height: '20px', width: '20px', color: '#facc15' }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '500', color: '#92400e' }}>
                    VAT Return Due Soon
                  </div>
                  <div style={{ fontSize: '14px', color: '#a16207', marginTop: '4px' }}>
                    Your {vatSummary?.nextDeadline.quarter} VAT return is due on {vatSummary?.nextDeadline.dueDate}. 
                    Don't forget to submit before the deadline to avoid penalties.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VAT Rates Reference */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb'
          }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Dutch VAT Rates ({selectedYear})
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '16px'
            }}>
              {DUTCH_VAT_RATES.map((rate) => (
                <div key={rate.rate} style={{
                  padding: '16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#111827'
                    }}>
                      {rate.label}
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#3b82f6'
                    }}>
                      {rate.rate}%
                    </div>
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {rate.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* VAT Returns History */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#111827',
                margin: '0'
              }}>
                VAT Returns - {selectedYear}
              </h2>
              <button
                onClick={generateVATReturn}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Generate Current Quarter
              </button>
            </div>

            {vatReturns.length === 0 ? (
              <div style={{
                padding: '48px 24px',
                textAlign: 'center'
              }}>
                <DocumentTextIcon style={{
                  height: '48px',
                  width: '48px',
                  color: '#9ca3af',
                  margin: '0 auto 16px'
                }} />
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '500',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  No VAT returns for {selectedYear}
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '20px'
                }}>
                  Generate your first VAT return based on current quarter data.
                </p>
                <button
                  onClick={generateVATReturn}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Generate VAT Return
                </button>
              </div>
            ) : (
              <div>
                {vatReturns.map((vatReturn) => (
                  <div key={vatReturn.id} style={{
                    padding: '16px 24px',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ flex: '1' }}>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '4px'
                      }}>
                        {vatReturn.quarterYear}
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: '#6b7280'
                      }}>
                        Due: {vatReturn.dueDate} • Status: {vatReturn.status}
                      </div>
                    </div>
                    <div style={{
                      textAlign: 'right',
                      marginRight: '16px'
                    }}>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: vatReturn.netVAT >= 0 ? '#dc2626' : '#059669'
                      }}>
                        {formatCurrency(Math.abs(vatReturn.netVAT))}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>
                        {vatReturn.netVAT >= 0 ? 'To Pay' : 'To Reclaim'}
                      </div>
                    </div>
                    <div style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: vatReturn.status === 'submitted' ? '#dcfce7' : vatReturn.status === 'overdue' ? '#fecaca' : '#f3f4f6',
                      color: vatReturn.status === 'submitted' ? '#166534' : vatReturn.status === 'overdue' ? '#dc2626' : '#374151'
                    }}>
                      {vatReturn.status.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'income-tax' && (
        <>
          {/* Income Tax Summary */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <CurrencyEuroIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Gross Income
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(taxCalculation?.grossIncome || 0)}
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <DocumentTextIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Deductible Expenses
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(taxCalculation?.deductibleExpenses || 0)}
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <ChartBarIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Taxable Income
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(taxCalculation?.taxableIncome || 0)}
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <ExclamationTriangleIcon style={{ height: '24px', width: '24px', color: '#dc2626' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Estimated Tax
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#dc2626' }}>
                {formatCurrency(taxCalculation?.totalTax || 0)}
              </div>
            </div>
          </div>

          {/* Tax Calculation Details */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb'
          }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Income Tax Calculation - {selectedYear}
            </h2>
            
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #f3f4f6'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>Gross Income</span>
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>
                  {formatCurrency(taxCalculation?.grossIncome || 0)}
                </span>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #f3f4f6'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>Less: Deductible Expenses</span>
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#059669' }}>
                  -{formatCurrency(taxCalculation?.deductibleExpenses || 0)}
                </span>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #f3f4f6'
              }}>
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>Taxable Income</span>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                  {formatCurrency(taxCalculation?.taxableIncome || 0)}
                </span>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #f3f4f6'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>Income Tax (30% avg rate)</span>
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#dc2626' }}>
                  {formatCurrency(taxCalculation?.incomeTax || 0)}
                </span>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                backgroundColor: '#f9fafb',
                borderRadius: '6px',
                paddingLeft: '16px',
                paddingRight: '16px'
              }}>
                <span style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>Total Tax Liability</span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#dc2626' }}>
                  {formatCurrency(taxCalculation?.totalTax || 0)}
                </span>
              </div>
            </div>

            <div style={{
              marginTop: '20px',
              padding: '16px',
              backgroundColor: '#eff6ff',
              borderRadius: '8px',
              border: '1px solid #dbeafe'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px'
              }}>
                <CheckCircleIcon style={{ height: '16px', width: '16px', color: '#3b82f6' }} />
                <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e40af' }}>
                  Tax Planning Tip
                </span>
              </div>
              <p style={{
                fontSize: '14px',
                color: '#1e40af',
                margin: '0'
              }}>
                As a self-employed SAP consultant, consider maximizing deductible expenses like training, 
                software licenses, and business equipment to reduce your taxable income.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Add animation styles */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default VATTax;