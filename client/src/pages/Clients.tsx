import React, { useState, useEffect } from 'react';
import { 
  UserGroupIcon, 
  PlusIcon,
  BuildingOfficeIcon,
  EnvelopeIcon,
  PhoneIcon,
  GlobeAltIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import api from '../lib/api';

interface Client {
  id: string;
  name: string;
  companyName?: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  vatNumber?: string;
  isActive: boolean;
  clientType: 'individual' | 'business';
  projects?: Array<{
    id: string;
    name: string;
    status: string;
  }>;
}

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [, setEditingClient] = useState<string | null>(null);
  const [newClient, setNewClient] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Netherlands',
    vatNumber: '',
    clientType: 'business' as 'individual' | 'business'
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.getClients({ limit: 50 }) as any;
      setClients(response.data || []);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClient = async () => {
    try {
      await api.createClient({
        name: newClient.name,
        company_name: newClient.companyName || null,
        email: newClient.email,
        phone: newClient.phone || null,
        website: newClient.website || null,
        address: newClient.address || null,
        city: newClient.city || null,
        postal_code: newClient.postalCode || null,
        country: newClient.country || 'Netherlands',
        vat_number: newClient.vatNumber || null,
        client_type: newClient.clientType,
        is_active: true
      });
      
      await fetchClients();
      setShowNewClientForm(false);
      setNewClient({
        name: '',
        companyName: '',
        email: '',
        phone: '',
        website: '',
        address: '',
        city: '',
        postalCode: '',
        country: 'Netherlands',
        vatNumber: '',
        clientType: 'business'
      });
    } catch (error) {
      console.error('Failed to create client:', error);
    }
  };

  const validateVAT = async (vatNumber: string) => {
    if (!vatNumber) return;
    
    try {
      const result = await api.validateVAT(vatNumber) as any;
      if (result.valid) {
        alert('VAT number is valid');
      } else {
        alert('VAT number is invalid');
      }
    } catch (error) {
      console.error('VAT validation failed:', error);
      alert('Failed to validate VAT number');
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
            Client Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280'
          }}>
            Manage your clients and their information
          </p>
        </div>
        <button
          onClick={() => setShowNewClientForm(true)}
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
          New Client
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
            <UserGroupIcon style={{ height: '24px', width: '24px', color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {clients.filter(c => c.isActive).length}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Active Clients</div>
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
            <BuildingOfficeIcon style={{ height: '24px', width: '24px', color: '#10b981' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#111827' }}>
                {clients.filter(c => c.clientType === 'business').length}
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Business Clients</div>
            </div>
          </div>
        </div>
      </div>

      {/* New Client Form */}
      {showNewClientForm && (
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
              Add New Client
            </h2>
            <button
              onClick={() => setShowNewClientForm(false)}
              style={{
                padding: '6px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                cursor: 'pointer'
              }}
            >
              <XMarkIcon style={{ height: '16px', width: '16px' }} />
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
                Client Type
              </label>
              <select
                value={newClient.clientType}
                onChange={(e) => setNewClient({...newClient, clientType: e.target.value as 'individual' | 'business'})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option value="business">Business</option>
                <option value="individual">Individual</option>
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
                Contact Name *
              </label>
              <input
                type="text"
                value={newClient.name}
                onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                placeholder="Contact person name"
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

            {newClient.clientType === 'business' && (
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '4px'
                }}>
                  Company Name
                </label>
                <input
                  type="text"
                  value={newClient.companyName}
                  onChange={(e) => setNewClient({...newClient, companyName: e.target.value})}
                  placeholder="Company name"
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
                Email *
              </label>
              <input
                type="email"
                value={newClient.email}
                onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                placeholder="client@example.com"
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
                Phone
              </label>
              <input
                type="tel"
                value={newClient.phone}
                onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                placeholder="+31 6 12345678"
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
                Website
              </label>
              <input
                type="url"
                value={newClient.website}
                onChange={(e) => setNewClient({...newClient, website: e.target.value})}
                placeholder="https://example.com"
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

            {newClient.clientType === 'business' && (
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '4px'
                }}>
                  VAT Number
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newClient.vatNumber}
                    onChange={(e) => setNewClient({...newClient, vatNumber: e.target.value})}
                    placeholder="NL123456789B01"
                    style={{
                      flex: '1',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => validateVAT(newClient.vatNumber)}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: '#f3f4f6',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer'
                    }}
                  >
                    Validate
                  </button>
                </div>
              </div>
            )}
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <button
              onClick={() => setShowNewClientForm(false)}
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
              onClick={handleCreateClient}
              disabled={!newClient.name || !newClient.email}
              style={{
                padding: '8px 16px',
                backgroundColor: newClient.name && newClient.email ? '#3b82f6' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: newClient.name && newClient.email ? 'pointer' : 'not-allowed'
              }}
            >
              Create Client
            </button>
          </div>
        </div>
      )}

      {/* Clients Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px'
      }}>
        {clients.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb'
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
              No clients yet
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '20px'
            }}>
              Add your first client to get started with project management.
            </p>
            <button
              onClick={() => setShowNewClientForm(true)}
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
              Add Client
            </button>
          </div>
        ) : (
          clients.map((client) => (
            <div key={client.id} style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb',
              transition: 'box-shadow 0.2s'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '16px'
              }}>
                <div style={{ flex: '1' }}>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '4px'
                  }}>
                    {client.name}
                  </h3>
                  {client.companyName && (
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      {client.companyName}
                    </p>
                  )}
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: client.clientType === 'business' ? '#dbeafe' : '#fef3c7',
                    color: client.clientType === 'business' ? '#1e40af' : '#92400e'
                  }}>
                    {client.clientType === 'business' ? 'Business' : 'Individual'}
                  </span>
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
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <EnvelopeIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                  <span style={{ fontSize: '14px', color: '#111827' }}>{client.email}</span>
                </div>
                
                {client.phone && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <PhoneIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                    <span style={{ fontSize: '14px', color: '#111827' }}>{client.phone}</span>
                  </div>
                )}
                
                {client.website && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <GlobeAltIcon style={{ height: '16px', width: '16px', color: '#6b7280' }} />
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: '14px',
                        color: '#3b82f6',
                        textDecoration: 'none'
                      }}
                    >
                      {client.website}
                    </a>
                  </div>
                )}
              </div>

              {client.projects && client.projects.length > 0 && (
                <div style={{
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid #f3f4f6'
                }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#6b7280',
                    marginBottom: '8px'
                  }}>
                    Active Projects ({client.projects.length})
                  </div>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px'
                  }}>
                    {client.projects.slice(0, 3).map((project) => (
                      <span
                        key={project.id}
                        style={{
                          padding: '2px 6px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          backgroundColor: '#f3f4f6',
                          color: '#374151'
                        }}
                      >
                        {project.name}
                      </span>
                    ))}
                    {client.projects.length > 3 && (
                      <span style={{
                        padding: '2px 6px',
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>
                        +{client.projects.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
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

export default Clients;