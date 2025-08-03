import React, { useState, useEffect } from 'react';
import { 
  ReceiptPercentIcon, 
  PlusIcon,
  DocumentArrowUpIcon,
  CameraIcon,
  TagIcon,
  CalendarIcon,
  CurrencyEuroIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface Expense {
  id: string;
  date: string;
  merchant: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  vatAmount: number;
  vatRate: number;
  project?: {
    id: string;
    name: string;
    client?: {
      name: string;
    };
  };
  receiptUrl?: string;
  isReimbursable: boolean;
  isApproved: boolean;
  submittedAt?: string;
  approvedAt?: string;
  createdAt: string;
}

const EXPENSE_CATEGORIES = [
  'Office Supplies',
  'Travel & Transportation',
  'Meals & Entertainment',
  'Software & Subscriptions',
  'Marketing & Advertising',
  'Professional Services',
  'Training & Education',
  'Equipment & Hardware',
  'Utilities',
  'Other'
];

const VAT_RATES = [
  { label: '0% (No VAT)', value: 0 },
  { label: '9% (Low rate)', value: 9 },
  { label: '21% (Standard rate)', value: 21 }
];

const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewExpenseForm, setShowNewExpenseForm] = useState(false);
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    merchant: '',
    description: '',
    amount: '',
    category: 'Other',
    projectId: '',
    vatRate: 21,
    isReimbursable: false,
    receiptFile: null as File | null
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [expensesResponse, projectsResponse] = await Promise.all([
        api.getExpenses({ limit: 50 }),
        api.getProjects({ isActive: true })
      ]);
      
      setExpenses((expensesResponse as any).data || []);
      setProjects((projectsResponse as any).data || []);
    } catch (error) {
      console.error('Failed to fetch expense data:', error);
      // Set dummy data for demonstration
      setExpenses([]);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateExpense = async () => {
    if (!newExpense.merchant || !newExpense.description || !newExpense.amount) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const amount = parseFloat(newExpense.amount);
      const vatAmount = (amount * newExpense.vatRate) / (100 + newExpense.vatRate);
      const netAmount = amount - vatAmount;

      const expenseData = {
        date: newExpense.date,
        merchant: newExpense.merchant,
        description: newExpense.description,
        amount: netAmount,
        vat_amount: vatAmount,
        vat_rate: newExpense.vatRate,
        category: newExpense.category,
        project_id: newExpense.projectId || null,
        is_reimbursable: newExpense.isReimbursable,
        currency: 'EUR'
      };

      // If there's a receipt file, upload it first
      if (newExpense.receiptFile) {
        const formData = new FormData();
        formData.append('receipt', newExpense.receiptFile);
        formData.append('expenseData', JSON.stringify(expenseData));
        
        await api.createExpenseWithReceipt(formData);
      } else {
        await api.createExpense(expenseData);
      }
      
      await fetchData();
      setShowNewExpenseForm(false);
      setNewExpense({
        date: new Date().toISOString().split('T')[0],
        merchant: '',
        description: '',
        amount: '',
        category: 'Other',
        projectId: '',
        vatRate: 21,
        isReimbursable: false,
        receiptFile: null
      });
    } catch (error) {
      console.error('Failed to create expense:', error);
      alert('Failed to create expense');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, { bg: string; text: string }> = {
      'Office Supplies': { bg: '#dbeafe', text: '#1e40af' },
      'Travel & Transportation': { bg: '#dcfce7', text: '#166534' },
      'Meals & Entertainment': { bg: '#fef3c7', text: '#92400e' },
      'Software & Subscriptions': { bg: '#e0e7ff', text: '#3730a3' },
      'Marketing & Advertising': { bg: '#fce7f3', text: '#be185d' },
      'Professional Services': { bg: '#f3e8ff', text: '#7c3aed' },
      'Training & Education': { bg: '#ecfdf5', text: '#065f46' },
      'Equipment & Hardware': { bg: '#f0f9ff', text: '#0c4a6e' },
      'Utilities': { bg: '#fef2f2', text: '#991b1b' },
      'Other': { bg: '#f3f4f6', text: '#374151' }
    };
    return colors[category] || colors['Other'];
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

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount + expense.vatAmount, 0);
  const totalVAT = expenses.reduce((sum, expense) => sum + expense.vatAmount, 0);
  const pendingExpenses = expenses.filter(e => !e.isApproved).length;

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
            Expense Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Track business expenses and manage receipts
          </p>
        </div>
        <button
          onClick={() => setShowNewExpenseForm(true)}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#2563eb';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#3b82f6';
          }}
        >
          <PlusIcon style={{ height: '16px', width: '16px' }} />
          Add Expense
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <CurrencyEuroIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(totalExpenses)}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Expenses</div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ReceiptPercentIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(totalVAT)}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>VAT Reclaimable</div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <CalendarIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {pendingExpenses}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Pending Approval</div>
            </div>
          </div>
        </div>
      </div>

      {/* New Expense Form */}
      {showNewExpenseForm && (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#111827',
              margin: '0'
            }}>
              Add New Expense
            </h2>
            <button
              onClick={() => setShowNewExpenseForm(false)}
              style={{
                padding: '6px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px',
            marginBottom: '20px'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Date *
              </label>
              <input
                type="date"
                value={newExpense.date}
                onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Merchant/Vendor *
              </label>
              <input
                type="text"
                value={newExpense.merchant}
                onChange={(e) => setNewExpense({...newExpense, merchant: e.target.value})}
                placeholder="Company or person paid"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Description *
              </label>
              <input
                type="text"
                value={newExpense.description}
                onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                placeholder="What was purchased"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Amount (incl. VAT) *
              </label>
              <input
                type="number"
                step="0.01"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                placeholder="0.00"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Category
              </label>
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                {EXPENSE_CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                VAT Rate
              </label>
              <select
                value={newExpense.vatRate}
                onChange={(e) => setNewExpense({...newExpense, vatRate: parseInt(e.target.value)})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                {VAT_RATES.map(rate => (
                  <option key={rate.value} value={rate.value}>{rate.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Project (Optional)
              </label>
              <select
                value={newExpense.projectId}
                onChange={(e) => setNewExpense({...newExpense, projectId: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option value="">No project</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name} {project.client && `(${project.client.name})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Receipt Upload
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setNewExpense({...newExpense, receiptFile: e.target.files?.[0] || null})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                marginTop: '4px'
              }}>
                PNG, JPG, or PDF up to 10MB
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '14px',
              color: '#374151',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={newExpense.isReimbursable}
                onChange={(e) => setNewExpense({...newExpense, isReimbursable: e.target.checked})}
                style={{ marginRight: '8px' }}
              />
              This expense is reimbursable
            </label>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <button
              onClick={() => setShowNewExpenseForm(false)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f3f4f6',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleCreateExpense}
              disabled={!newExpense.merchant || !newExpense.description || !newExpense.amount}
              style={{
                padding: '8px 16px',
                backgroundColor: newExpense.merchant && newExpense.description && newExpense.amount ? '#3b82f6' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: newExpense.merchant && newExpense.description && newExpense.amount ? 'pointer' : 'not-allowed'
              }}
            >
              Add Expense
            </button>
          </div>
        </div>
      )}

      {/* Expenses List */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#111827',
            margin: '0'
          }}>
            Recent Expenses
          </h2>
        </div>

        {expenses.length === 0 ? (
          <div style={{
            padding: '48px 24px',
            textAlign: 'center'
          }}>
            <ReceiptPercentIcon style={{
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
              No expenses yet
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '20px'
            }}>
              Start tracking your business expenses and receipts.
            </p>
            <button
              onClick={() => setShowNewExpenseForm(true)}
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
              Add Expense
            </button>
          </div>
        ) : (
          <div>
            {expenses.map((expense) => (
              <div key={expense.id} style={{
                padding: '16px 24px',
                borderBottom: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ flex: '1' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#111827'
                    }}>
                      {expense.merchant}
                    </div>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: getCategoryColor(expense.category).bg,
                      color: getCategoryColor(expense.category).text
                    }}>
                      {expense.category}
                    </span>
                    {expense.isReimbursable && (
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: '#fef3c7',
                        color: '#92400e'
                      }}>
                        Reimbursable
                      </span>
                    )}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    marginBottom: '4px'
                  }}>
                    {expense.description}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    {new Date(expense.date).toLocaleDateString()} 
                    {expense.project && ` • ${expense.project.name}`}
                    {expense.receiptUrl && ' • Has receipt'}
                  </div>
                </div>
                <div style={{
                  textAlign: 'right',
                  marginRight: '16px'
                }}>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#111827'
                  }}>
                    {formatCurrency(expense.amount + expense.vatAmount)}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    VAT: {formatCurrency(expense.vatAmount)} ({expense.vatRate}%)
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '8px'
                }}>
                  {expense.receiptUrl && (
                    <button
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: '#f3f4f6',
                        color: '#6b7280',
                        cursor: 'pointer'
                      }}
                    >
                      <EyeIcon style={{ height: '16px', width: '16px' }} />
                    </button>
                  )}
                  <button
                    style={{
                      padding: '6px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#f3f4f6',
                      color: '#6b7280',
                      cursor: 'pointer'
                    }}
                  >
                    <PencilIcon style={{ height: '16px', width: '16px' }} />
                  </button>
                  <button
                    style={{
                      padding: '6px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      cursor: 'pointer'
                    }}
                  >
                    <TrashIcon style={{ height: '16px', width: '16px' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add animation styles */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Expenses;