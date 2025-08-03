import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '48px 16px',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Logo and Header */}
      <div style={{
        margin: '0 auto',
        width: '100%',
        maxWidth: '400px',
        marginBottom: '32px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <Link to="/" style={{
            display: 'flex',
            alignItems: 'center',
            textDecoration: 'none'
          }}>
            <div style={{
              backgroundColor: 'white',
              color: '#1e40af',
              padding: '12px',
              borderRadius: '8px',
              marginRight: '12px'
            }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold' }}>A</span>
            </div>
            <div>
              <span style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: 'white',
                letterSpacing: '0.05em'
              }}>
                AVYAAN
              </span>
              <div style={{
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: '500',
                marginTop: '-4px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em'
              }}>
                SAP Consulting
              </div>
            </div>
          </Link>
        </div>
        
        <h1 style={{
          textAlign: 'center',
          fontSize: '32px',
          fontWeight: '900',
          color: 'white',
          marginBottom: '8px'
        }}>
          Business Portal
        </h1>
        <p style={{
          textAlign: 'center',
          fontSize: '16px',
          color: 'rgba(255, 255, 255, 0.8)',
          margin: '0'
        }}>
          Access your business management dashboard
        </p>
      </div>

      {/* Login Form */}
      <div style={{
        margin: '0 auto',
        width: '100%',
        maxWidth: '400px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '32px',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}>
          <div style={{
            textAlign: 'center',
            marginBottom: '24px'
          }}>
            <div style={{
              backgroundColor: '#dbeafe',
              padding: '16px',
              borderRadius: '50%',
              width: '80px',
              height: '80px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto'
            }}>
              <LockClosedIcon style={{ height: '40px', width: '40px', color: '#2563eb' }} />
            </div>
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '8px'
            }}>
              Sign In
            </h2>
            <p style={{
              color: '#6b7280',
              fontSize: '14px'
            }}>
              Enter your credentials to access the system
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                marginBottom: '24px'
              }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none'
                }}>
                  <UserIcon style={{ height: '20px', width: '20px', color: '#9ca3af' }} />
                </div>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none',
                    transition: 'border-color 0.3s ease',
                    backgroundColor: 'white'
                  }}
                  placeholder="admin@avyaan.nl"
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#2563eb';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none'
                }}>
                  <LockClosedIcon style={{ height: '20px', width: '20px', color: '#9ca3af' }} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px 44px 12px 44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none',
                    transition: 'border-color 0.3s ease',
                    backgroundColor: 'white'
                  }}
                  placeholder="password123"
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#2563eb';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  {showPassword ? (
                    <EyeSlashIcon style={{ height: '20px', width: '20px', color: '#9ca3af' }} />
                  ) : (
                    <EyeIcon style={{ height: '20px', width: '20px', color: '#9ca3af' }} />
                  )}
                </button>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '14px',
                color: '#374151',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  style={{
                    marginRight: '8px',
                    width: '16px',
                    height: '16px',
                    accentColor: '#2563eb'
                  }}
                />
                Remember me
              </label>

              <a
                href="#"
                style={{
                  fontSize: '14px',
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.textDecoration = 'underline';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textDecoration = 'none';
                }}
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                backgroundColor: isLoading ? '#9ca3af' : '#2563eb',
                color: 'white',
                padding: '16px 24px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '700',
                border: 'none',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = '#1e40af';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }
              }}
            >
              {isLoading ? (
                <>
                  <div style={{
                    animation: 'spin 1s linear infinite',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    borderTopColor: 'white',
                    marginRight: '8px'
                  }}></div>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Default Credentials Info */}
          <div style={{
            marginTop: '24px',
            padding: '16px',
            backgroundColor: '#f3f4f6',
            borderRadius: '8px',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Default Login Credentials:
            </h4>
            <div style={{
              fontSize: '13px',
              color: '#6b7280',
              lineHeight: '1.5'
            }}>
              <div><strong>Email:</strong> admin@avyaan.nl</div>
              <div><strong>Password:</strong> password123</div>
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <div style={{
              borderTop: '1px solid #e5e7eb',
              paddingTop: '24px',
              textAlign: 'center'
            }}>
              <p style={{
                fontSize: '14px',
                color: '#6b7280',
                margin: '0'
              }}>
                This is a private business management system.{' '}
                <Link to="/contact" style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}>
                  Contact us
                </Link>{' '}
                for access or visit our{' '}
                <Link to="/" style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}>
                  public website
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        <div style={{
          marginTop: '32px',
          textAlign: 'center'
        }}>
          <Link 
            to="/"
            style={{
              color: 'white',
              textDecoration: 'none',
              fontWeight: '500',
              fontSize: '16px',
              display: 'inline-flex',
              alignItems: 'center',
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>

      {/* Add spinner animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;