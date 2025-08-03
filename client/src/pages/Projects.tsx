import React, { useState, useEffect } from 'react';
import { 
  FolderIcon, 
  PlusIcon,
  CalendarIcon,
  CurrencyEuroIcon,
  ClockIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface Project {
  id: string;
  name: string;
  description?: string;
  client?: {
    id: string;
    name: string;
    companyName?: string;
  };
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  projectType: 'fixed_price' | 'hourly' | 'retainer';
  budget?: number;
  hourlyRate?: number;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  totalHours?: number;
  billedAmount?: number;
}

interface Client {
  id: string;
  name: string;
  companyName?: string;
}

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    clientId: '',
    status: 'planning' as Project['status'],
    projectType: 'hourly' as Project['projectType'],
    budget: '',
    hourlyRate: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsResponse, clientsResponse] = await Promise.all([
        api.getProjects({ limit: 50 }),
        api.getClients({ isActive: true })
      ]);
      
      setProjects((projectsResponse as any).data || []);
      setClients((clientsResponse as any).data || []);
    } catch (error) {
      console.error('Failed to fetch project data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = async () => {
    try {
      await api.createProject({
        name: newProject.name,
        description: newProject.description || null,
        client_id: newProject.clientId,
        status: newProject.status,
        project_type: newProject.projectType,
        budget: newProject.budget ? parseFloat(newProject.budget) : null,
        hourly_rate: newProject.hourlyRate ? parseFloat(newProject.hourlyRate) : null,
        start_date: newProject.startDate || null,
        end_date: newProject.endDate || null,
        is_active: true
      });
      
      await fetchData();
      setShowNewProjectForm(false);
      setNewProject({
        name: '',
        description: '',
        clientId: '',
        status: 'planning',
        projectType: 'hourly',
        budget: '',
        hourlyRate: '',
        startDate: '',
        endDate: ''
      });
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const getStatusColor = (status: Project['status']) => {
    const colors = {
      planning: { bg: '#fef3c7', text: '#92400e' },
      active: { bg: '#dcfce7', text: '#166534' },
      on_hold: { bg: '#fde68a', text: '#b45309' },
      completed: { bg: '#dbeafe', text: '#1e40af' },
      cancelled: { bg: '#fecaca', text: '#dc2626' }
    };
    return colors[status] || colors.planning;
  };

  const getTypeColor = (type: Project['projectType']) => {
    const colors = {
      fixed_price: { bg: '#e0e7ff', text: '#5b21b6' },
      hourly: { bg: '#ecfdf5', text: '#047857' },
      retainer: { bg: '#fef2f2', text: '#b91c1c' }
    };
    return colors[type] || colors.hourly;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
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

  const activeProjects = projects.filter(p => p.status === 'active');
  const completedProjects = projects.filter(p => p.status === 'completed');
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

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
            Project Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Manage your projects and track their progress
          </p>
        </div>
        <button
          onClick={() => setShowNewProjectForm(true)}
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
          New Project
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
            <FolderIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {activeProjects.length}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Active Projects</div>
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
            <ChartBarIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {completedProjects.length}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Completed</div>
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
            <CurrencyEuroIcon style={{ height: '24px', width: '24px', color: '#f59e0b' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {formatCurrency(totalBudget)}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Budget</div>
            </div>
          </div>
        </div>
      </div>

      {/* New Project Form */}
      {showNewProjectForm && (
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
              Create New Project
            </h2>
            <button
              onClick={() => setShowNewProjectForm(false)}
              style={{
                padding: '6px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                cursor: 'pointer'
              }}
            >
              ×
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
                Project Name *
              </label>
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                placeholder="Enter project name"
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
                Client *
              </label>
              <select
                value={newProject.clientId}
                onChange={(e) => setNewProject({...newProject, clientId: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option value="">Select client...</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} {client.companyName && `(${client.companyName})`}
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
                Project Type
              </label>
              <select
                value={newProject.projectType}
                onChange={(e) => setNewProject({...newProject, projectType: e.target.value as Project['projectType']})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option value="hourly">Hourly Rate</option>
                <option value="fixed_price">Fixed Price</option>
                <option value="retainer">Retainer</option>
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
                Status
              </label>
              <select
                value={newProject.status}
                onChange={(e) => setNewProject({...newProject, status: e.target.value as Project['status']})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {newProject.projectType === 'hourly' && (
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '4px'
                }}>
                  Hourly Rate (€)
                </label>
                <input
                  type="number"
                  value={newProject.hourlyRate}
                  onChange={(e) => setNewProject({...newProject, hourlyRate: e.target.value})}
                  placeholder="85.00"
                  step="0.01"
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
            )}

            {newProject.projectType === 'fixed_price' && (
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '4px'
                }}>
                  Budget (€)
                </label>
                <input
                  type="number"
                  value={newProject.budget}
                  onChange={(e) => setNewProject({...newProject, budget: e.target.value})}
                  placeholder="5000.00"
                  step="0.01"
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
            )}

            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                Start Date
              </label>
              <input
                type="date"
                value={newProject.startDate}
                onChange={(e) => setNewProject({...newProject, startDate: e.target.value})}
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
                End Date
              </label>
              <input
                type="date"
                value={newProject.endDate}
                onChange={(e) => setNewProject({...newProject, endDate: e.target.value})}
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

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '4px'
            }}>
              Description
            </label>
            <textarea
              value={newProject.description}
              onChange={(e) => setNewProject({...newProject, description: e.target.value})}
              placeholder="Project description and requirements..."
              rows={3}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                outline: 'none',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <button
              onClick={() => setShowNewProjectForm(false)}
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
              onClick={handleCreateProject}
              disabled={!newProject.name || !newProject.clientId}
              style={{
                padding: '8px 16px',
                backgroundColor: newProject.name && newProject.clientId ? '#3b82f6' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: newProject.name && newProject.clientId ? 'pointer' : 'not-allowed'
              }}
            >
              Create Project
            </button>
          </div>
        </div>
      )}

      {/* Projects Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '20px'
      }}>
        {projects.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb'
          }}>
            <FolderIcon style={{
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
              No projects yet
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '20px'
            }}>
              Create your first project to start tracking time and managing work.
            </p>
            <button
              onClick={() => setShowNewProjectForm(true)}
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
              Create Project
            </button>
          </div>
        ) : (
          projects.map((project) => {
            const statusColor = getStatusColor(project.status);
            const typeColor = getTypeColor(project.projectType);
            
            return (
              <div key={project.id} style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px'
                }}>
                  <div style={{ flex: '1' }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      color: '#111827',
                      marginBottom: '4px'
                    }}>
                      {project.name}
                    </h3>
                    {project.client && (
                      <p style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        marginBottom: '8px'
                      }}>
                        {project.client.name}
                        {project.client.companyName && ` • ${project.client.companyName}`}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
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

                <div style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: statusColor.bg,
                    color: statusColor.text
                  }}>
                    {project.status.replace('_', ' ')}
                  </span>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: typeColor.bg,
                    color: typeColor.text
                  }}>
                    {project.projectType.replace('_', ' ')}
                  </span>
                </div>

                {project.description && (
                  <p style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    marginBottom: '16px',
                    lineHeight: '1.5'
                  }}>
                    {project.description}
                  </p>
                )}

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px',
                  paddingTop: '16px',
                  borderTop: '1px solid #f3f4f6'
                }}>
                  {project.hourlyRate && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <CurrencyEuroIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                      <span style={{ fontSize: '14px', color: '#111827' }}>
                        {formatCurrency(project.hourlyRate)}/hr
                      </span>
                    </div>
                  )}
                  
                  {project.budget && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <CurrencyEuroIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                      <span style={{ fontSize: '14px', color: '#111827' }}>
                        Budget: {formatCurrency(project.budget)}
                      </span>
                    </div>
                  )}
                  
                  {project.totalHours !== undefined && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <ClockIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                      <span style={{ fontSize: '14px', color: '#111827' }}>
                        {project.totalHours}h logged
                      </span>
                    </div>
                  )}
                  
                  {project.startDate && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <CalendarIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                      <span style={{ fontSize: '14px', color: '#111827' }}>
                        {new Date(project.startDate).toLocaleDateString('nl-NL')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Projects;