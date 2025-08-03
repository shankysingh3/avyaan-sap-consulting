import React, { useState, useEffect } from 'react';
import { 
  DocumentTextIcon, 
  PlusIcon,
  EyeIcon,
  PaperAirplaneIcon,
  BanknotesIcon,
  CalendarIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface Invoice {
  id: string;
  invoiceNumber: string;
  client: {
    id: string;
    name: string;
    companyName?: string;
    email: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
    vatNumber?: string;
  };
  project?: {
    id: string;
    name: string;
  };
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
    vatRate: number;
  }>;
  notes?: string;
  createdAt: string;
  paidAt?: string;
}

interface TimeEntry {
  id: string;
  date: string;
  hours: number;
  taskDescription: string;
  project: {
    id: string;
    name: string;
    client: {
      id: string;
      name: string;
      companyName?: string;
    };
  };
  billable: boolean;
  invoiced: boolean;
}

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [uninvoicedEntries, setUninvoicedEntries] = useState<TimeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invoicesResponse, entriesResponse] = await Promise.all([
        api.getInvoices({ limit: 50 }),
        api.getTimesheets({ invoiced: false, billable: true })
      ]);
      
      setInvoices((invoicesResponse as any).data || []);
      setUninvoicedEntries((entriesResponse as any).data || []);
    } catch (error) {
      console.error('Failed to fetch invoice data:', error);
      // Set dummy data for demonstration
      setInvoices([]);
      setUninvoicedEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateInvoice = async () => {
    if (selectedEntries.length === 0 || !selectedClient) {
      alert('Please select a client and at least one time entry');
      return;
    }

    try {
      await api.createInvoiceFromTimesheets({
        clientId: selectedClient,
        timesheetIds: selectedEntries,
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 30 days from now
      });
      
      await fetchData();
      setShowCreateForm(false);
      setSelectedEntries([]);
      setSelectedClient('');
    } catch (error) {
      console.error('Failed to create invoice:', error);
      alert('Failed to create invoice');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const getStatusColor = (status: Invoice['status']) => {
    const colors = {
      draft: { bg: '#f3f4f6', text: '#374151' },
      sent: { bg: '#dbeafe', text: '#1e40af' },
      paid: { bg: '#dcfce7', text: '#166534' },
      overdue: { bg: '#fecaca', text: '#dc2626' },
      cancelled: { bg: '#f3f4f6', text: '#6b7280' }
    };
    return colors[status] || colors.draft;
  };

  const groupEntriesByClient = (entries: TimeEntry[]) => {
    return entries.reduce((groups, entry) => {
      const clientId = entry.project.client.id;
      const clientName = entry.project.client.companyName || entry.project.client.name;
      
      if (!groups[clientId]) {
        groups[clientId] = {
          client: entry.project.client,
          entries: [],
          totalHours: 0,
          totalAmount: 0
        };
      }
      
      groups[clientId].entries.push(entry);
      groups[clientId].totalHours += entry.hours;
      groups[clientId].totalAmount += entry.hours * 85; // Default rate €85/hour
      
      return groups;
    }, {} as Record<string, any>);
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

  const clientGroups = groupEntriesByClient(uninvoicedEntries);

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
            Invoice Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Create and manage invoices from timesheet entries
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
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
          Create Invoice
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
            <DocumentTextIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {invoices.length}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Invoices</div>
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
            <ClockIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {uninvoicedEntries.reduce((sum, entry) => sum + entry.hours, 0).toFixed(1)}h
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Unbilled Hours</div>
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
            <BanknotesIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.totalAmount, 0))}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Paid Amount</div>
            </div>
          </div>
        </div>
      </div>

      {/* Unbilled Time Alert */}
      {uninvoicedEntries.length > 0 && (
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
                Unbilled Time Available
              </div>
              <div style={{ fontSize: '14px', color: '#a16207', marginTop: '4px' }}>
                You have {uninvoicedEntries.reduce((sum, entry) => sum + entry.hours, 0).toFixed(1)} hours 
                of unbilled time worth approximately {formatCurrency(uninvoicedEntries.reduce((sum, entry) => sum + entry.hours * 85, 0))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Form */}
      {showCreateForm && (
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
              Create Invoice from Time Entries
            </h2>
            <button
              onClick={() => setShowCreateForm(false)}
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

          <div style={{ marginBottom: '20px' }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '500',
              color: '#111827',
              marginBottom: '12px'
            }}>
              Select Client and Time Entries
            </h3>

            {Object.entries(clientGroups).map(([clientId, group]: [string, any]) => (
              <div key={clientId} style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                marginBottom: '16px',
                overflow: 'hidden'
              }}>
                <div style={{
                  backgroundColor: '#f9fafb',
                  padding: '16px',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input
                      type="radio"
                      name="client"
                      value={clientId}
                      checked={selectedClient === clientId}
                      onChange={(e) => {
                        setSelectedClient(e.target.value);
                        setSelectedEntries(group.entries.map((entry: any) => entry.id));
                      }}
                      style={{ marginRight: '8px' }}
                    />
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: '500', color: '#111827' }}>
                        {group.client.companyName || group.client.name}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>
                        {group.totalHours.toFixed(1)} hours • {formatCurrency(group.totalAmount)}
                      </div>
                    </div>
                  </div>
                </div>
                
                {selectedClient === clientId && (
                  <div style={{ padding: '16px' }}>
                    {group.entries.map((entry: any) => (
                      <div key={entry.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '8px 0',
                        borderBottom: '1px solid #f3f4f6'
                      }}>
                        <input
                          type="checkbox"
                          checked={selectedEntries.includes(entry.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEntries([...selectedEntries, entry.id]);
                            } else {
                              setSelectedEntries(selectedEntries.filter(id => id !== entry.id));
                            }
                          }}
                          style={{ marginRight: '12px' }}
                        />
                        <div style={{ flex: '1' }}>
                          <div style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>
                            {entry.project.name}
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>
                            {entry.taskDescription} • {entry.date} • {entry.hours}h
                          </div>
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>
                          {formatCurrency(entry.hours * 85)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <button
              onClick={() => setShowCreateForm(false)}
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
              onClick={handleCreateInvoice}
              disabled={selectedEntries.length === 0 || !selectedClient}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedEntries.length > 0 && selectedClient ? '#3b82f6' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: selectedEntries.length > 0 && selectedClient ? 'pointer' : 'not-allowed'
              }}
            >
              Create Invoice ({selectedEntries.length} entries)
            </button>
          </div>
        </div>
      )}

      {/* Invoices List */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        border: '1px solid #e5e7eb',
        overflow: 'hidden'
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
            Recent Invoices
          </h2>
        </div>

        {invoices.length === 0 ? (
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
              No invoices yet
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '20px'
            }}>
              Create your first invoice from unbilled time entries.
            </p>
            {uninvoicedEntries.length > 0 && (
              <button
                onClick={() => setShowCreateForm(true)}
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
                Create Invoice
              </button>
            )}
          </div>
        ) : (
          <div>
            {invoices.map((invoice) => (
              <div key={invoice.id} style={{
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
                      {invoice.invoiceNumber}
                    </div>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: getStatusColor(invoice.status).bg,
                      color: getStatusColor(invoice.status).text
                    }}>
                      {invoice.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {invoice.client.companyName || invoice.client.name} • Due: {new Date(invoice.dueDate).toLocaleDateString()}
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
                    {formatCurrency(invoice.totalAmount)}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    {invoice.currency} • {invoice.items.length} item{invoice.items.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '8px'
                }}>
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
                  {invoice.status === 'draft' && (
                    <button
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        cursor: 'pointer'
                      }}
                    >
                      <PaperAirplaneIcon style={{ height: '16px', width: '16px' }} />
                    </button>
                  )}
                  {invoice.status === 'sent' && (
                    <button
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: '#dcfce7',
                        color: '#166534',
                        cursor: 'pointer'
                      }}
                    >
                      <CheckCircleIcon style={{ height: '16px', width: '16px' }} />
                    </button>
                  )}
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

export default Invoices;