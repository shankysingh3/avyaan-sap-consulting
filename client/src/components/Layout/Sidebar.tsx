import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  ClockIcon,
  UserGroupIcon,
  FolderIcon,
  DocumentTextIcon,
  CurrencyEuroIcon,
  ReceiptPercentIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Timer', href: '/dashboard/timer', icon: ClockIcon },
  { name: 'Timesheets', href: '/dashboard/timesheets', icon: ClockIcon },
  { name: 'Clients', href: '/dashboard/clients', icon: UserGroupIcon },
  { name: 'Projects', href: '/dashboard/projects', icon: FolderIcon },
  { name: 'Invoices', href: '/dashboard/invoices', icon: DocumentTextIcon },
  { name: 'Expenses', href: '/dashboard/expenses', icon: ReceiptPercentIcon },
  { name: 'VAT & Tax', href: '/dashboard/vat', icon: CurrencyEuroIcon },
  { name: 'Reports', href: '/dashboard/reports', icon: ChartBarIcon },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div style={{
      display: 'flex',
      position: 'fixed',
      top: '0',
      bottom: '0',
      left: '0',
      width: '256px',
      flexDirection: 'column'
    }}>
      <div style={{
        flex: '1',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '0',
        backgroundColor: 'white',
        borderRight: '1px solid #e5e7eb'
      }}>
        <div style={{
          flex: '1',
          display: 'flex',
          flexDirection: 'column',
          paddingTop: '20px',
          paddingBottom: '16px',
          overflowY: 'auto'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: '0',
            paddingLeft: '16px',
            paddingRight: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                flexShrink: '0',
                width: '32px',
                height: '32px',
                backgroundColor: '#1e40af',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '18px'
                }}>A</span>
              </div>
              <div style={{ marginLeft: '12px' }}>
                <h1 style={{
                  fontSize: '18px',
                  fontWeight: '500',
                  color: '#111827'
                }}>Avyaan</h1>
                <p style={{
                  fontSize: '12px',
                  color: '#6b7280'
                }}>SAP Consulting</p>
              </div>
            </div>
          </div>
          <nav style={{
            marginTop: '32px',
            flex: '1',
            paddingLeft: '8px',
            paddingRight: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  style={{
                    backgroundColor: isActive ? '#dbeafe' : 'transparent',
                    borderLeft: `4px solid ${isActive ? '#3b82f6' : 'transparent'}`,
                    color: isActive ? '#1e40af' : '#4b5563',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '12px',
                    paddingRight: '12px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    borderRadius: '0 6px 6px 0'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                      e.currentTarget.style.color = '#111827';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#4b5563';
                    }
                  }}
                >
                  <item.icon
                    style={{
                      color: isActive ? '#3b82f6' : '#9ca3af',
                      marginRight: '12px',
                      height: '20px',
                      width: '20px',
                      flexShrink: '0'
                    }}
                    aria-hidden="true"
                  />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>
        <div style={{
          flexShrink: '0',
          display: 'flex',
          borderTop: '1px solid #e5e7eb',
          padding: '16px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%'
          }}>
            <div style={{ flexShrink: '0' }}>
              <div style={{
                width: '32px',
                height: '32px',
                backgroundColor: '#d1d5db',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{
                  color: '#4b5563',
                  fontWeight: '500',
                  fontSize: '14px'
                }}>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
            </div>
            <div style={{
              marginLeft: '12px',
              flex: '1'
            }}>
              <p style={{
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151'
              }}>
                {user?.firstName} {user?.lastName}
              </p>
              <p style={{
                fontSize: '12px',
                color: '#6b7280'
              }}>{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;