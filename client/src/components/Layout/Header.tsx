import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bars3Icon, 
  BellIcon, 
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <div style={{
      position: 'sticky',
      top: '0',
      zIndex: '10',
      flexShrink: '0',
      display: 'flex',
      height: '64px',
      backgroundColor: 'white',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      borderBottom: '1px solid #e5e7eb'
    }}>
      <button
        type="button"
        style={{
          paddingLeft: '16px',
          paddingRight: '16px',
          borderRight: '1px solid #e5e7eb',
          color: '#6b7280',
          outline: 'none',
          display: 'block'
        }}
        className="md:hidden"
        onClick={() => setSidebarOpen(true)}
      >
        <span style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: '0' }}>Open sidebar</span>
        <Bars3Icon style={{ height: '24px', width: '24px' }} aria-hidden="true" />
      </button>
      <div style={{
        flex: '1',
        paddingLeft: '16px',
        paddingRight: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ flex: '1' }}>
          <h1 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#111827'
          }}>
            Business Management
          </h1>
        </div>
        <div style={{
          marginLeft: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          {/* Notifications */}
          <button
            type="button"
            style={{
              backgroundColor: 'white',
              padding: '4px',
              borderRadius: '50%',
              color: '#9ca3af',
              outline: 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'color 0.15s ease-in-out'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#6b7280';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#9ca3af';
            }}
          >
            <span style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: '0' }}>View notifications</span>
            <BellIcon style={{ height: '24px', width: '24px' }} aria-hidden="true" />
          </button>

          {/* Profile dropdown */}
          <div style={{ marginLeft: '12px', position: 'relative' }}>
            <div>
              <button
                type="button"
                style={{
                  maxWidth: '12rem',
                  backgroundColor: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '14px',
                  borderRadius: '50px',
                  outline: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px 12px 4px 4px'
                }}
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <span style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: '0' }}>Open user menu</span>
                <div style={{
                  height: '32px',
                  width: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#d1d5db',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
                <span style={{
                  marginLeft: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151'
                }}>
                  {user?.firstName} {user?.lastName}
                </span>
                <ChevronDownIcon style={{
                  marginLeft: '8px',
                  height: '16px',
                  width: '16px',
                  color: '#9ca3af'
                }} />
              </button>
            </div>
            {userMenuOpen && (
              <div style={{
                position: 'absolute',
                right: '0',
                marginTop: '8px',
                width: '192px',
                borderRadius: '6px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                paddingTop: '4px',
                paddingBottom: '4px',
                backgroundColor: 'white',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                outline: 'none',
                zIndex: '50'
              }}>
                <div style={{
                  paddingLeft: '16px',
                  paddingRight: '16px',
                  paddingTop: '8px',
                  paddingBottom: '8px',
                  fontSize: '12px',
                  color: '#6b7280',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  {user?.email}
                </div>
                <Link
                  to="/"
                  onClick={() => setUserMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    paddingLeft: '16px',
                    paddingRight: '16px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    fontSize: '14px',
                    color: '#374151',
                    textDecoration: 'none',
                    transition: 'background-color 0.15s ease-in-out'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <GlobeAltIcon style={{
                    marginRight: '8px',
                    height: '16px',
                    width: '16px'
                  }} />
                  Public Website
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setUserMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    paddingLeft: '16px',
                    paddingRight: '16px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    fontSize: '14px',
                    color: '#374151',
                    border: 'none',
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease-in-out',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <ArrowRightOnRectangleIcon style={{
                    marginRight: '8px',
                    height: '16px',
                    width: '16px'
                  }} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;