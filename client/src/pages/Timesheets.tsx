import React, { useState, useEffect } from 'react';
import { 
  ClockIcon, 
  PlusIcon, 
  PlayIcon,
  StopIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface TimeEntry {
  id: string;
  date: string;
  hours: number;
  taskDescription: string;
  project?: {
    id: string;
    name: string;
    client?: {
      name: string;
    };
  };
  billable: boolean;
  invoiced: boolean;
  approved: boolean;
  workType: string;
  locationType: string;
}

interface Project {
  id: string;
  name: string;
  client?: {
    name: string;
  };
}

const Timesheets: React.FC = () => {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [, setShowNewEntryForm] = useState(false);
  const [, setEditingEntry] = useState<string | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentTimer, setCurrentTimer] = useState<any>(null);
  const [newEntry, setNewEntry] = useState({
    projectId: '',
    date: new Date().toISOString().split('T')[0],
    hours: '',
    taskDescription: '',
    billable: true,
    workType: 'Development',
    locationType: 'Remote'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [timesheetsResponse, projectsResponse] = await Promise.all([
        api.getTimesheets({ limit: 50 }),
        api.getProjects({ isActive: true })
      ]);
      
      setTimeEntries((timesheetsResponse as any).data || []);
      setProjects((projectsResponse as any).data || []);
    } catch (error) {
      console.error('Failed to fetch timesheet data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateEntry = async () => {
    try {
      await api.createTimesheet({
        project_id: newEntry.projectId,
        date: newEntry.date,
        hours: parseFloat(newEntry.hours),
        task_description: newEntry.taskDescription,
        billable: newEntry.billable,
        work_type: newEntry.workType,
        location_type: newEntry.locationType
      });
      
      await fetchData();
      setShowNewEntryForm(false);
      setNewEntry({
        projectId: '',
        date: new Date().toISOString().split('T')[0],
        hours: '',
        taskDescription: '',
        billable: true,
        workType: 'Development',
        locationType: 'Remote'
      });
    } catch (error) {
      console.error('Failed to create timesheet entry:', error);
    }
  };

  const handleStartTimer = async () => {
    if (!newEntry.projectId || !newEntry.taskDescription) {
      alert('Please select a project and enter task description');
      return;
    }
    
    try {
      const timer = await api.startTimer({
        projectId: newEntry.projectId,
        taskDescription: newEntry.taskDescription,
        workType: newEntry.workType,
        locationType: newEntry.locationType
      });
      
      setCurrentTimer(timer);
      setIsTimerRunning(true);
    } catch (error) {
      console.error('Failed to start timer:', error);
    }
  };

  const handleStopTimer = async () => {
    if (!currentTimer) return;
    
    try {
      await api.stopTimer(currentTimer.id);
      setIsTimerRunning(false);
      setCurrentTimer(null);
      await fetchData();
    } catch (error) {
      console.error('Failed to stop timer:', error);
    }
  };

  // const formatCurrency = (amount: number) => {
  //   return new Intl.NumberFormat('nl-NL', {
  //     style: 'currency',
  //     currency: 'EUR',
  //   }).format(amount);
  // };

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
            Time Tracking
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Track your work hours and manage timesheets
          </p>
        </div>
        <button
          onClick={() => setShowNewEntryForm(true)}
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
          New Entry
        </button>
      </div>

      {/* Timer Section */}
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
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <ClockIcon style={{ height: '20px', width: '20px' }} />
          Quick Timer
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '16px'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '4px'
            }}>
              Project
            </label>
            <select
              value={newEntry.projectId}
              onChange={(e) => setNewEntry({...newEntry, projectId: e.target.value})}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                outline: 'none'
              }}
            >
              <option value="">Select project...</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name} {project.client?.name && `(${project.client.name})`}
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
              Task Description
            </label>
            <input
              type="text"
              value={newEntry.taskDescription}
              onChange={(e) => setNewEntry({...newEntry, taskDescription: e.target.value})}
              placeholder="What are you working on?"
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
        </div>
        
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
          {!isTimerRunning ? (
            <button
              onClick={handleStartTimer}
              style={{
                backgroundColor: '#10b981',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <PlayIcon style={{ height: '16px', width: '16px' }} />
              Start Timer
            </button>
          ) : (
            <button
              onClick={handleStopTimer}
              style={{
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <StopIcon style={{ height: '16px', width: '16px' }} />
              Stop Timer
            </button>
          )}
          
          {isTimerRunning && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#10b981',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#10b981',
                borderRadius: '50%',
                animation: 'pulse 2s infinite'
              }}></div>
              Timer running...
            </div>
          )}
        </div>
      </div>

      {/* Time Entries Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{
          padding: '20px 24px',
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
            Recent Time Entries
          </h2>
          <div style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            {timeEntries.length} entries
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Date</th>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Project</th>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Task</th>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'right',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Hours</th>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Status</th>
                <th style={{
                  padding: '12px 24px',
                  textAlign: 'right',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {timeEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{
                    padding: '48px 24px',
                    textAlign: 'center',
                    color: '#6b7280',
                    fontSize: '14px'
                  }}>
                    No time entries found. Start tracking your time!
                  </td>
                </tr>
              ) : (
                timeEntries.map((entry) => (
                  <tr key={entry.id} style={{
                    borderBottom: '1px solid #f3f4f6'
                  }}>
                    <td style={{
                      padding: '16px 24px',
                      fontSize: '14px',
                      color: '#111827'
                    }}>
                      {new Date(entry.date).toLocaleDateString('nl-NL')}
                    </td>
                    <td style={{
                      padding: '16px 24px'
                    }}>
                      <div>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: '#111827'
                        }}>
                          {entry.project?.name || 'No project'}
                        </div>
                        {entry.project?.client?.name && (
                          <div style={{
                            fontSize: '12px',
                            color: '#6b7280'
                          }}>
                            {entry.project.client.name}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{
                      padding: '16px 24px',
                      fontSize: '14px',
                      color: '#111827',
                      maxWidth: '300px'
                    }}>
                      <div style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {entry.taskDescription}
                      </div>
                    </td>
                    <td style={{
                      padding: '16px 24px',
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#111827'
                    }}>
                      {entry.hours}h
                    </td>
                    <td style={{
                      padding: '16px 24px',
                      textAlign: 'center'
                    }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: entry.billable ? '#dcfce7' : '#fef3c7',
                          color: entry.billable ? '#166534' : '#92400e'
                        }}>
                          {entry.billable ? 'Billable' : 'Non-billable'}
                        </span>
                        {entry.invoiced && (
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '500',
                            backgroundColor: '#dbeafe',
                            color: '#1e40af'
                          }}>
                            Invoiced
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{
                      padding: '16px 24px',
                      textAlign: 'right'
                    }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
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
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add animation styles */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default Timesheets;