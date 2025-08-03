import React, { useState, useEffect } from 'react';
import { 
  ChartBarIcon, 
  DocumentArrowDownIcon,
  CalendarIcon,
  CurrencyEuroIcon,
  ClockIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  EyeIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface ReportSummary {
  revenue: {
    thisMonth: number;
    lastMonth: number;
    growth: number;
    ytd: number;
  };
  hours: {
    thisMonth: number;
    lastMonth: number;
    billable: number;
    utilization: number;
  };
  clients: {
    active: number;
    new: number;
    retention: number;
  };
  projects: {
    active: number;
    completed: number;
    avgDuration: number;
  };
}

interface RevenueData {
  month: string;
  revenue: number;
  hours: number;
  projects: number;
}

interface ClientReport {
  id: string;
  name: string;
  companyName?: string;
  totalRevenue: number;
  totalHours: number;
  projectCount: number;
  lastActivity: string;
  avgHourlyRate: number;
}

interface ProjectReport {
  id: string;
  name: string;
  client: string;
  revenue: number;
  hours: number;
  status: string;
  profitability: number;
  startDate: string;
  endDate?: string;
}

const REPORT_PERIODS = [
  { label: 'This Month', value: 'month' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'This Year', value: 'year' },
  { label: 'Last 12 Months', value: '12months' },
  { label: 'Custom Range', value: 'custom' }
];

const Reports: React.FC = () => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [clientReports, setClientReports] = useState<ClientReport[]>([]);
  const [projectReports, setProjectReports] = useState<ProjectReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [activeReport, setActiveReport] = useState<'overview' | 'clients' | 'projects' | 'time'>('overview');

  useEffect(() => {
    fetchReportData();
  }, [selectedPeriod]);

  const fetchReportData = async () => {
    try {
      const [summaryResponse, revenueResponse, clientsResponse, projectsResponse] = await Promise.all([
        api.getReportSummary({ period: selectedPeriod }),
        api.getRevenueReport({ period: selectedPeriod }),
        api.getClientReports({ period: selectedPeriod }),
        api.getProjectReports({ period: selectedPeriod })
      ]);
      
      setSummary((summaryResponse as any).data || null);
      setRevenueData((revenueResponse as any).data || []);
      setClientReports((clientsResponse as any).data || []);
      setProjectReports((projectsResponse as any).data || []);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
      // Set dummy data for demonstration
      const dummySummary: ReportSummary = {
        revenue: {
          thisMonth: 12750.00,
          lastMonth: 11200.00,
          growth: 13.8,
          ytd: 125000.00
        },
        hours: {
          thisMonth: 150,
          lastMonth: 132,
          billable: 142,
          utilization: 94.7
        },
        clients: {
          active: 8,
          new: 2,
          retention: 87.5
        },
        projects: {
          active: 5,
          completed: 12,
          avgDuration: 45
        }
      };

      const dummyRevenue: RevenueData[] = [
        { month: 'Jan', revenue: 8500, hours: 100, projects: 3 },
        { month: 'Feb', revenue: 11200, hours: 132, projects: 4 },
        { month: 'Mar', revenue: 12750, hours: 150, projects: 5 },
        { month: 'Apr', revenue: 9800, hours: 115, projects: 3 },
        { month: 'May', revenue: 13500, hours: 159, projects: 6 },
        { month: 'Jun', revenue: 11900, hours: 140, projects: 4 }
      ];

      const dummyClients: ClientReport[] = [
        {
          id: '1',
          name: 'TechCorp Solutions',
          totalRevenue: 45000,
          totalHours: 529,
          projectCount: 3,
          lastActivity: '2024-03-15',
          avgHourlyRate: 85
        },
        {
          id: '2',
          name: 'Global Manufacturing',
          companyName: 'GM Industries',
          totalRevenue: 32000,
          totalHours: 376,
          projectCount: 2,
          lastActivity: '2024-03-10',
          avgHourlyRate: 85
        }
      ];

      setSummary(dummySummary);
      setRevenueData(dummyRevenue);
      setClientReports(dummyClients);
      setProjectReports([]);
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

  const exportReport = async (type: 'pdf' | 'excel' | 'csv') => {
    try {
      const response = await api.exportReport({
        type,
        period: selectedPeriod,
        reportType: activeReport
      });
      
      // Create download link
      const blob = new Blob([response.data], { 
        type: type === 'pdf' ? 'application/pdf' : type === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `avyaan_${activeReport}_report_${selectedPeriod}.${type === 'excel' ? 'xlsx' : type}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export report:', error);
      alert('Report export will be available after implementing backend integration');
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
            Business Reports
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Analytics and insights for your SAP consulting business
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              outline: 'none'
            }}
          >
            {REPORT_PERIODS.map(period => (
              <option key={period.value} value={period.value}>{period.label}</option>
            ))}
          </select>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => exportReport('pdf')}
              style={{
                backgroundColor: '#dc2626',
                color: 'white',
                padding: '8px 12px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <DocumentArrowDownIcon style={{ height: '14px', width: '14px' }} />
              PDF
            </button>
            <button
              onClick={() => exportReport('excel')}
              style={{
                backgroundColor: '#059669',
                color: 'white',
                padding: '8px 12px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <DocumentArrowDownIcon style={{ height: '14px', width: '14px' }} />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Report Navigation */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '4px'
      }}>
        {[
          { key: 'overview', label: 'Overview', icon: ChartBarIcon },
          { key: 'clients', label: 'Clients', icon: UserGroupIcon },
          { key: 'projects', label: 'Projects', icon: FunnelIcon },
          { key: 'time', label: 'Time Analysis', icon: ClockIcon }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveReport(key as any)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: activeReport === key ? '#eff6ff' : 'transparent',
              color: activeReport === key ? '#1e40af' : '#6b7280',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <Icon style={{ height: '16px', width: '16px' }} />
            {label}
          </button>
        ))}
      </div>

      {/* Overview Report */}
      {activeReport === 'overview' && (
        <>
          {/* Key Metrics */}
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
                  Monthly Revenue
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {formatCurrency(summary?.revenue.thisMonth || 0)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                {(summary?.revenue.growth || 0) >= 0 ? (
                  <ArrowTrendingUpIcon style={{ height: '14px', width: '14px', color: '#059669' }} />
                ) : (
                  <ArrowTrendingDownIcon style={{ height: '14px', width: '14px', color: '#dc2626' }} />
                )}
                <span style={{ 
                  color: (summary?.revenue.growth || 0) >= 0 ? '#059669' : '#dc2626',
                  fontWeight: '500'
                }}>
                  {Math.abs(summary?.revenue.growth || 0).toFixed(1)}%
                </span>
                <span style={{ color: '#6b7280' }}>vs last month</span>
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
                <ClockIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Billable Hours
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {summary?.hours.billable || 0}h
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {summary?.hours.utilization || 0}% utilization rate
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
                <UserGroupIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Active Clients
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {summary?.clients.active || 0}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {summary?.clients.new || 0} new this period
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
                <ChartBarIcon style={{ height: '24px', width: '24px', color: '#8b5cf6' }} />
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                  Avg. Project Duration
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                {summary?.projects.avgDuration || 0} days
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {summary?.projects.active || 0} active projects
              </div>
            </div>
          </div>

          {/* Revenue Trend Chart */}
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
              Revenue Trend - Last 6 Months
            </h2>
            <div style={{
              display: 'flex',
              alignItems: 'end',
              gap: '16px',
              height: '300px',
              padding: '20px 0'
            }}>
              {revenueData.map((data, index) => {
                const maxRevenue = Math.max(...revenueData.map(d => d.revenue));
                const height = (data.revenue / maxRevenue) * 250;
                
                return (
                  <div key={index} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: '1'
                  }}>
                    <div style={{
                      backgroundColor: '#3b82f6',
                      width: '100%',
                      maxWidth: '40px',
                      height: `${height}px`,
                      borderRadius: '4px 4px 0 0',
                      marginBottom: '8px',
                      position: 'relative',
                      cursor: 'pointer'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: '-24px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#111827',
                        whiteSpace: 'nowrap'
                      }}>
                        {formatCurrency(data.revenue)}
                      </div>
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#6b7280'
                    }}>
                      {data.month}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#9ca3af'
                    }}>
                      {data.hours}h
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Client Report */}
      {activeReport === 'clients' && (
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
              Client Performance Report
            </h2>
          </div>

          {clientReports.length === 0 ? (
            <div style={{
              padding: '48px 24px',
              textAlign: 'center'
            }}>
              <UserGroupIcon style={{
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
                No client data available
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>
                Client reports will appear here once you have project data.
              </p>
            </div>
          ) : (
            <div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto auto auto auto auto',
                gap: '16px',
                padding: '12px 24px',
                backgroundColor: '#f9fafb',
                fontSize: '12px',
                fontWeight: '500',
                color: '#6b7280',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <div>Client</div>
                <div>Company</div>
                <div>Revenue</div>
                <div>Hours</div>
                <div>Projects</div>
                <div>Avg Rate</div>
                <div>Last Activity</div>
              </div>
              {clientReports.map((client) => (
                <div key={client.id} style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto auto auto auto auto',
                  gap: '16px',
                  padding: '16px 24px',
                  borderBottom: '1px solid #e5e7eb',
                  alignItems: 'center'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#111827'
                  }}>
                    {client.name}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {client.companyName || '-'}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#111827'
                  }}>
                    {formatCurrency(client.totalRevenue)}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {client.totalHours}h
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {client.projectCount}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {formatCurrency(client.avgHourlyRate)}/h
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {new Date(client.lastActivity).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Projects Report */}
      {activeReport === 'projects' && (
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
              Project Performance Report
            </h2>
          </div>

          <div style={{
            padding: '48px 24px',
            textAlign: 'center'
          }}>
            <ChartBarIcon style={{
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
              Project Reports Coming Soon
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280'
            }}>
              Detailed project profitability and performance analytics will be available here.
            </p>
          </div>
        </div>
      )}

      {/* Time Analysis Report */}
      {activeReport === 'time' && (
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
              Time Analysis Report
            </h2>
          </div>

          <div style={{
            padding: '48px 24px',
            textAlign: 'center'
          }}>
            <ClockIcon style={{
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
              Time Analysis Coming Soon
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280'
            }}>
              Detailed time utilization and productivity analytics will be available here.
            </p>
          </div>
        </div>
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

export default Reports;