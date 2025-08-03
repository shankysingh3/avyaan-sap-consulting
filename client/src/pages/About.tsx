import React from 'react';
import { Link } from 'react-router-dom';
import {
  AcademicCapIcon,
  BuildingOfficeIcon,
  ClockIcon,
  GlobeEuropeAfricaIcon,
  CheckBadgeIcon,
  ArrowRightIcon,
  UserIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

const About: React.FC = () => {
  const expertise = [
    {
      area: 'SAP Implementation',
      years: '8+ Years',
      description: 'End-to-end SAP project implementations across various industries',
    },
    {
      area: 'ABAP Development',
      years: '10+ Years',
      description: 'Custom development, enhancements, and system integrations',
    },
    {
      area: 'SAP HANA & S/4HANA',
      years: '5+ Years',
      description: 'Migration projects and performance optimization',
    },
    {
      area: 'SAP Fiori/UI5',
      years: '4+ Years',
      description: 'Modern user interface development and user experience design',
    },
  ];

  const certifications = [
    'SAP Certified Application Associate - SAP S/4HANA',
    'SAP Certified Development Associate - ABAP with SAP NetWeaver',
    'SAP Certified Technology Associate - SAP HANA',
    'SAP Certified Application Associate - SAP Fiori Implementation',
    'SAP Certified Application Associate - Financial Accounting (FI)',
    'SAP Certified Application Associate - Management Accounting (CO)',
  ];

  const industries = [
    'Manufacturing & Automotive',
    'Financial Services & Banking',
    'Retail & Consumer Goods',
    'Healthcare & Life Sciences',
    'Oil & Gas',
    'Public Sector',
    'Utilities',
    'Telecommunications',
  ];

  const values = [
    {
      icon: CheckBadgeIcon,
      title: 'Quality Excellence',
      description: 'Committed to delivering high-quality solutions that exceed expectations',
    },
    {
      icon: ClockIcon,
      title: 'Timely Delivery',
      description: 'Respect for project timelines and milestone commitments',
    },
    {
      icon: UserIcon,
      title: 'Client Focus',
      description: 'Understanding your business needs and providing tailored solutions',
    },
    {
      icon: ChartBarIcon,
      title: 'Continuous Learning',
      description: 'Staying current with latest SAP technologies and best practices',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'white', fontFamily: 'Inter, sans-serif' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
        color: 'white',
        padding: '80px 16px'
      }}>
        <div style={{ 
          maxWidth: '1280px', 
          margin: '0 auto', 
          textAlign: 'center' 
        }}>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 8vw, 4rem)',
            fontWeight: '900',
            marginBottom: '24px',
            lineHeight: '1.1'
          }}>
            About Avyaan SAP Consulting
          </h1>
          <p style={{
            fontSize: '20px',
            maxWidth: '800px',
            margin: '0 auto',
            lineHeight: '1.6',
            opacity: 0.9
          }}>
            Your trusted SAP partner in the Netherlands, delivering innovative 
            solutions that drive business transformation and operational excellence.
          </p>
        </div>
      </section>

      {/* Introduction Section */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: '64px',
            alignItems: 'center'
          }}>
            <div>
              <h2 style={{
                fontSize: 'clamp(2rem, 6vw, 3rem)',
                fontWeight: '900',
                color: '#111827',
                marginBottom: '24px'
              }}>
                Dedicated SAP Expert
              </h2>
              <div style={{ fontSize: '18px', color: '#4b5563', lineHeight: '1.6' }}>
                <p style={{ marginBottom: '24px' }}>
                  Welcome to Avyaan SAP Consulting. I'm a passionate SAP consultant and developer 
                  based in the Netherlands, with over a decade of experience helping businesses 
                  harness the power of SAP technologies.
                </p>
                <p style={{ marginBottom: '24px' }}>
                  My journey in the SAP ecosystem began with a fascination for how enterprise 
                  software can transform business operations. Over the years, I've had the 
                  privilege of working with companies across various industries, from small 
                  businesses to large enterprises, helping them achieve their digital 
                  transformation goals.
                </p>
                <p style={{ marginBottom: '0' }}>
                  What sets me apart is my commitment to understanding each client's unique 
                  business challenges and delivering solutions that not only meet technical 
                  requirements but also drive tangible business value. I believe in building 
                  long-term partnerships based on trust, quality, and results.
                </p>
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
              padding: '32px',
              borderRadius: '16px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  backgroundColor: '#2563eb',
                  color: 'white',
                  padding: '24px',
                  borderRadius: '50%',
                  width: '96px',
                  height: '96px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px auto'
                }}>
                  <BuildingOfficeIcon style={{ height: '48px', width: '48px' }} />
                </div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: '#111827',
                  marginBottom: '16px'
                }}>
                  Netherlands-Based Expert
                </h3>
                <p style={{
                  color: '#4b5563',
                  marginBottom: '24px',
                  fontSize: '16px',
                  lineHeight: '1.6'
                }}>
                  Located in the heart of Europe, I serve clients across the Netherlands 
                  and the broader European market with on-site and remote consulting services.
                </p>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563eb',
                  fontSize: '16px',
                  fontWeight: '600'
                }}>
                  <GlobeEuropeAfricaIcon style={{ height: '24px', width: '24px', marginRight: '8px' }} />
                  Amsterdam, Netherlands
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expertise Section */}
      <section style={{ padding: '80px 16px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Areas of Expertise
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              Deep technical knowledge backed by years of hands-on experience
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '32px'
          }}>
            {expertise.map((item, index) => (
              <div key={index} style={{
                backgroundColor: 'white',
                padding: '32px',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px'
                }}>
                  <h3 style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    color: '#111827',
                    margin: '0'
                  }}>
                    {item.area}
                  </h3>
                  <span style={{
                    backgroundColor: '#dbeafe',
                    color: '#1e40af',
                    padding: '4px 12px',
                    borderRadius: '16px',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    {item.years}
                  </span>
                </div>
                <p style={{
                  color: '#4b5563',
                  fontSize: '16px',
                  lineHeight: '1.6',
                  margin: '0'
                }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Professional Certifications
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              Validated expertise through official SAP certifications
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '24px'
          }}>
            {certifications.map((cert, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  backgroundColor: '#dcfce7',
                  padding: '12px',
                  borderRadius: '8px',
                  marginRight: '16px',
                  flexShrink: 0
                }}>
                  <AcademicCapIcon style={{ height: '24px', width: '24px', color: '#15803d' }} />
                </div>
                <span style={{
                  color: '#374151',
                  fontWeight: '600',
                  fontSize: '16px'
                }}>
                  {cert}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Section */}
      <section style={{ padding: '80px 16px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Industry Experience
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              Cross-industry expertise with deep understanding of sector-specific requirements
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px'
          }}>
            {industries.map((industry, index) => (
              <div key={index} style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  backgroundColor: '#dbeafe',
                  padding: '12px',
                  borderRadius: '50%',
                  width: '64px',
                  height: '64px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto'
                }}>
                  <BuildingOfficeIcon style={{ height: '32px', width: '32px', color: '#2563eb' }} />
                </div>
                <h3 style={{
                  fontWeight: '700',
                  color: '#111827',
                  fontSize: '16px',
                  margin: '0'
                }}>
                  {industry}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              My Core Values
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              The principles that guide every project and client relationship
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '32px'
          }}>
            {values.map((value, index) => (
              <div key={index} style={{ textAlign: 'center' }}>
                <div style={{
                  backgroundColor: '#dbeafe',
                  padding: '16px',
                  borderRadius: '16px',
                  width: '80px',
                  height: '80px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px auto'
                }}>
                  <value.icon style={{ height: '40px', width: '40px', color: '#2563eb' }} />
                </div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#111827',
                  marginBottom: '16px'
                }}>
                  {value.title}
                </h3>
                <p style={{
                  color: '#4b5563',
                  fontSize: '16px',
                  lineHeight: '1.6',
                  margin: '0'
                }}>
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Approach Section */}
      <section style={{
        padding: '80px 16px',
        background: 'linear-gradient(135deg, #2563eb, #1e40af)',
        color: 'white'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: '64px',
            alignItems: 'center'
          }}>
            <div>
              <h2 style={{
                fontSize: 'clamp(2rem, 6vw, 3rem)',
                fontWeight: '900',
                marginBottom: '24px'
              }}>
                My Consulting Philosophy
              </h2>
              <div style={{
                color: '#bfdbfe',
                fontSize: '18px',
                lineHeight: '1.6'
              }}>
                <p style={{ marginBottom: '16px' }}>
                  "Technology is only as good as the problem it solves." This philosophy 
                  drives every project I undertake. I don't just implement SAP systems; 
                  I transform business processes.
                </p>
                <p style={{ marginBottom: '16px' }}>
                  My approach combines technical excellence with business acumen. I take 
                  time to understand your industry, your challenges, and your goals before 
                  recommending solutions.
                </p>
                <p style={{ marginBottom: '0' }}>
                  Success is measured not just by project completion, but by the tangible 
                  business value delivered and the long-term satisfaction of my clients.
                </p>
              </div>
            </div>

            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              padding: '32px',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: '700',
                marginBottom: '24px'
              }}>
                Ready to Transform Your Business?
              </h3>
              <p style={{
                color: '#bfdbfe',
                marginBottom: '24px',
                fontSize: '16px',
                lineHeight: '1.6'
              }}>
                Let's discuss how my expertise can help you achieve your SAP objectives 
                and drive your business forward.
              </p>
              <Link
                to="/contact"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  backgroundColor: 'white',
                  color: '#2563eb',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '700',
                  textDecoration: 'none',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                Get in Touch
                <ArrowRightIcon style={{ marginLeft: '8px', height: '20px', width: '20px' }} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '32px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{
                fontSize: '48px',
                fontWeight: '900',
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                50+
              </div>
              <div style={{
                color: '#6b7280',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                Projects Completed
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '48px',
                fontWeight: '900',
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                10+
              </div>
              <div style={{
                color: '#6b7280',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                Years Experience
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '48px',
                fontWeight: '900',
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                8
              </div>
              <div style={{
                color: '#6b7280',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                Industries Served
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '48px',
                fontWeight: '900',
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                100%
              </div>
              <div style={{
                color: '#6b7280',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                Client Satisfaction
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;