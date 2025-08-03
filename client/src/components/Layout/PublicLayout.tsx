import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bars3Icon,
  XMarkIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

interface PublicLayoutProps {
  children: React.ReactNode;
}

const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (href: string) => location.pathname === href;

  return (
    <div style={{ minHeight: '100vh', background: 'white', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.8)', 
        backdropFilter: 'blur(16px)', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
        position: 'sticky', 
        top: 0, 
        zIndex: 50 
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            height: '80px',
            width: '100%'
          }}>
            {/* Logo */}
            <div style={{ flexShrink: 0 }}>
              <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                <div style={{ 
                  background: '#111827', 
                  color: 'white', 
                  padding: '8px', 
                  borderRadius: '8px' 
                }}>
                  <span style={{ fontSize: '24px', fontWeight: 'bold' }}>A</span>
                </div>
                <div style={{ marginLeft: '12px' }}>
                  <span style={{ 
                    fontSize: '20px', 
                    fontWeight: 'bold', 
                    color: '#111827', 
                    letterSpacing: '0.05em' 
                  }}>
                    AVYAAN
                  </span>
                  <div style={{ 
                    fontSize: '12px', 
                    color: '#6b7280', 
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

            {/* Desktop Navigation & CTA */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '32px' 
            }} className="hidden md:flex">
              <nav style={{ display: 'flex', gap: '8px' }}>
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      color: isActive(item.href) ? 'white' : '#4b5563',
                      backgroundColor: isActive(item.href) ? '#111827' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive(item.href)) {
                        e.currentTarget.style.color = '#111827';
                        e.currentTarget.style.backgroundColor = '#f3f4f6';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive(item.href)) {
                        e.currentTarget.style.color = '#4b5563';
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Link
                  to="/login"
                  style={{
                    color: '#4b5563',
                    fontSize: '14px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    textDecoration: 'none',
                    transition: 'color 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#111827';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#4b5563';
                  }}
                >
                  Login
                </Link>
                <Link
                  to="/contact"
                  style={{
                    backgroundColor: '#111827',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#374151';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#111827';
                  }}
                >
                  Get a Quote
                </Link>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md text-gray-600 hover:bg-gray-100 transition-colors duration-300"
              >
                {isMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-lg">
            <div className="px-4 pt-2 pb-4 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-semibold uppercase tracking-wide transition-colors ${ 
                    isActive(item.href)
                      ? 'text-white bg-gray-900'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="border-t border-gray-200 pt-4 mt-4 flex items-center justify-between">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-600 hover:text-gray-900 text-sm font-semibold uppercase tracking-wide transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-gray-900 text-white px-5 py-2.5 rounded-md text-sm font-semibold uppercase tracking-wide hover:bg-gray-800 transition-all shadow-sm"
                >
                  Get a Quote
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer style={{ backgroundColor: '#111827', color: 'white' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px 48px 16px' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '32px',
            paddingTop: '48px'
          }}>
            {/* Company Info */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ 
                  backgroundColor: 'white', 
                  color: '#111827', 
                  padding: '8px', 
                  borderRadius: '8px' 
                }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold' }}>A</span>
                </div>
                <div style={{ marginLeft: '12px' }}>
                  <span style={{ 
                    fontSize: '16px', 
                    fontWeight: 'bold', 
                    color: 'white' 
                  }}>
                    Avyaan SAP Consulting
                  </span>
                </div>
              </div>
              <p style={{ 
                color: '#9ca3af', 
                fontSize: '14px', 
                lineHeight: '1.5', 
                marginBottom: '0' 
              }}>
                Your trusted partner for innovative SAP solutions.
              </p>
            </div>

            {/* Links */}
            <div>
              <h3 style={{ 
                fontSize: '12px', 
                fontWeight: '600', 
                textTransform: 'uppercase', 
                letterSpacing: '0.1em', 
                color: '#9ca3af', 
                marginBottom: '16px' 
              }}>Links</h3>
              <ul style={{ listStyle: 'none', padding: '0', margin: '0' }}>
                <li style={{ marginBottom: '8px' }}>
                  <Link 
                    to="/" 
                    style={{ 
                      color: '#d1d5db', 
                      fontSize: '14px', 
                      textDecoration: 'none',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                  >
                    Home
                  </Link>
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <Link 
                    to="/services" 
                    style={{ 
                      color: '#d1d5db', 
                      fontSize: '14px', 
                      textDecoration: 'none',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                  >
                    Services
                  </Link>
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <Link 
                    to="/about" 
                    style={{ 
                      color: '#d1d5db', 
                      fontSize: '14px', 
                      textDecoration: 'none',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                  >
                    About
                  </Link>
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <Link 
                    to="/contact" 
                    style={{ 
                      color: '#d1d5db', 
                      fontSize: '14px', 
                      textDecoration: 'none',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 style={{ 
                fontSize: '12px', 
                fontWeight: '600', 
                textTransform: 'uppercase', 
                letterSpacing: '0.1em', 
                color: '#9ca3af', 
                marginBottom: '16px' 
              }}>Contact</h3>
              <ul style={{ listStyle: 'none', padding: '0', margin: '0' }}>
                <li style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  color: '#d1d5db', 
                  marginBottom: '8px' 
                }}>
                  <PhoneIcon style={{ height: '14px', width: '14px', marginRight: '8px', color: '#9ca3af' }} />
                  <span style={{ fontSize: '14px' }}>+31 6 21491023</span>
                </li>
                <li style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  color: '#d1d5db', 
                  marginBottom: '8px' 
                }}>
                  <EnvelopeIcon style={{ height: '14px', width: '14px', marginRight: '8px', color: '#9ca3af' }} />
                  <span style={{ fontSize: '14px' }}>info@avyaan.nl</span>
                </li>
                <li style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  color: '#d1d5db', 
                  marginBottom: '8px' 
                }}>
                  <MapPinIcon style={{ height: '14px', width: '14px', marginRight: '8px', color: '#9ca3af' }} />
                  <span style={{ fontSize: '14px' }}>Amsterdam, NL</span>
                </li>
              </ul>
            </div>
          </div>

          <div style={{ 
            borderTop: '1px solid #374151', 
            marginTop: '32px', 
            paddingTop: '24px', 
            display: 'flex', 
            flexDirection: 'column',
            gap: '16px'
          }}>
            <p style={{ 
              color: '#6b7280', 
              fontSize: '12px', 
              margin: '0', 
              textAlign: 'center' 
            }}>
              &copy; {new Date().getFullYear()} Avyaan SAP Consulting. All rights reserved.
            </p>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '24px', 
              flexWrap: 'wrap' 
            }}>
              <span style={{ color: '#6b7280', fontSize: '12px' }}>KVK: [Your KVK Number]</span>
              <span style={{ color: '#6b7280', fontSize: '12px' }}>BTW: [Your BTW Number]</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;