import { Link } from 'react-router-dom';
import {
  ServerIcon,
  CloudIcon,
  CodeBracketIcon,
  ChartBarIcon,
  DevicePhoneMobileIcon,
  ArrowRightIcon,
  CheckIcon,
  Cog6ToothIcon,
  DocumentChartBarIcon,
  CloudArrowUpIcon,
} from '@heroicons/react/24/outline';

const Services: React.FC = () => {
  const mainServices = [
    {
      icon: CodeBracketIcon,
      title: 'Custom SAP Development (ABAP, RICEF)',
      description: 'Comprehensive ABAP development services from legacy ABAP/4 to modern ABAP OO, including complete RICEF object lifecycle management and performance optimization.',
      features: [
        'ABAP/4 and ABAP Object-Oriented Programming',
        'RICEF Objects: Reports, Interfaces, Conversions, Enhancements, Forms',
        'Smart Forms, Adobe Forms, and SAP Script Development',
        'ALV Grid, Tree, and Hierarchical Sequential Lists',
        'BDC Programming (Batch Data Communication)',
        'LSMW (Legacy System Migration Workbench)',
        'User Exits, Customer Exits, and Enhancement Framework',
        'Business Add-Ins (BADIs) Implementation',
        'Workflow Development and Configuration',
        'Background Job Scheduling and Monitoring',
        'Data Dictionary Objects (Tables, Views, Domains, Data Elements)',
        'Function Modules and Function Groups',
        'Class-Based Programming with Design Patterns',
        'Exception Handling and Error Management',
        'Performance Tuning and SQL Optimization',
        'Code Reviews and Quality Assurance',
        'Transport Management and Version Control',
        'Unit Testing with ABAP Unit Framework'
      ],
    },
    {
      icon: DevicePhoneMobileIcon,
      title: 'SAP Fiori and UI5 Development',
      description: 'End-to-end Fiori and SAPUI5 application development with modern UX/UI design principles, responsive layouts, and seamless integration with SAP backend systems.',
      features: [
        'Fiori Analytical Apps (KPI Tiles, Charts, Smart Business)',
        'Fiori Transactional Apps (Create, Update, Approve workflows)',
        'Fiori Fact Sheet Apps (Master Data Display)',
        'Custom SAPUI5 Applications from Scratch',
        'Fiori Elements and Freestyle Development',
        'SAP Fiori Launchpad Configuration and Theming',
        'Mobile-First Responsive Design Patterns',
        'Cross-Platform Compatibility (iOS, Android, Web)',
        'User Experience (UX) Design and Optimization',
        'Accessibility Compliance (Section 508, WCAG)',
        'OData V2/V4 Service Integration',
        'Gateway Service Development and Configuration',
        'Frontend-Backend Data Binding and Validation',
        'Custom Controls and Component Development',
        'Fiori App Performance Optimization',
        'Progressive Web App (PWA) Implementation',
        'Device API Integration (Camera, GPS, Push Notifications)',
        'SAP Mobile Platform Integration',
        'Fiori App Testing and Quality Assurance',
        'App Deployment to Fiori Launchpad',
        'Version Management and Continuous Integration',
        'User Training and Documentation'
      ],
    },
    {
      icon: Cog6ToothIcon,
      title: 'SAP Integrations (Proxies, IDOCs, BAPIs)',
      description: 'Enterprise-grade SAP integration solutions using multiple technologies for seamless data exchange between SAP and external systems.',
      features: [
        'Web Service Development (SOAP/REST APIs)',
        'Proxy Generation, Configuration, and Monitoring',
        'IDOC Processing, Customization, and Error Handling',
        'BAPI Development, Enhancement, and Wrapper Creation',
        'RFC (Remote Function Call) Programming',
        'SAP PI/PO Integration Scenarios and Mappings',
        'SAP Cloud Platform Integration (CPI/HCI)',
        'Third-party System Integrations (ERP, CRM, E-commerce)',
        'File-based Integrations (CSV, XML, JSON)',
        'Database Direct Connectivity and Data Replication',
        'Message Queuing and Asynchronous Processing',
        'Error Handling and Retry Mechanisms',
        'Integration Monitoring and Alerting',
        'Security Implementation (SSL, OAuth, API Keys)',
        'Performance Testing and Optimization',
        'Documentation and Knowledge Transfer'
      ],
    },
    {
      icon: DocumentChartBarIcon,
      title: 'Advanced Reporting (CDS Views, AMDP, OData)',
      description: 'Modern analytics and reporting solutions leveraging S/4HANA capabilities, in-memory computing, and real-time data processing for business intelligence.',
      features: [
        'Core Data Services (CDS) Views Development',
        'CDS Analytical and Transactional Models',
        'ABAP Managed Database Procedures (AMDP)',
        'SQL Script Programming for HANA',
        'OData V2/V4 Service Development and Optimization',
        'Gateway Service Configuration and Enhancement',
        'SAP Analytics Cloud (SAC) Integration',
        'Real-time Operational Reporting Dashboards',
        'Embedded Analytics Implementation',
        'Smart Business KPI and Evaluation',
        'Virtual Data Models (VDM) Creation',
        'Data Modeling and ETL Processes',
        'HANA Calculation Views and Procedures',
        'Multi-dimensional Reporting (BW on HANA)',
        'Mobile Analytics and Responsive Dashboards',
        'Performance Monitoring and Optimization',
        'Data Security and Authorization Concepts',
        'Report Migration from Classic to S/4HANA'
      ],
    },
    {
      icon: ServerIcon,
      title: 'Business Process Optimization (SD, MM, HR)',
      description: 'Optimization and customization of SAP modules including Sales & Distribution, Materials Management, and HR.',
      features: [
        'Sales & Distribution (SD) Customization',
        'Materials Management (MM) Configuration',
        'Human Resources (HR) Implementation',
        'Financial Accounting (FI) and Controlling (CO)',
        'Production Planning (PP) Setup',
        'Quality Management (QM) Processes',
      ],
    },
    {
      icon: CloudArrowUpIcon,
      title: 'S/4HANA Migrations & Cloud Readiness',
      description: 'Migration planning and execution from ECC to S/4HANA, cloud integration, and digital transformation.',
      features: [
        'S/4HANA Readiness Assessment',
        'System Conversion (Brownfield)',
        'New Implementation (Greenfield)',
        'Selective Data Transition',
        'Cloud Integration and Hybrid Scenarios',
        'Change Management and Training',
      ],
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
            Comprehensive SAP Services
          </h1>
          <p style={{
            fontSize: '20px',
            maxWidth: '800px',
            margin: '0 auto',
            lineHeight: '1.6',
            opacity: 0.9
          }}>
            From implementation to optimization, I provide end-to-end SAP consulting services 
            tailored to your business needs. Specializing in ABAP development, Fiori/UI5, 
            and complete digital transformation.
          </p>
        </div>
      </section>

      {/* Main Services */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Core SAP Services
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              Specialized expertise across the entire SAP ecosystem
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: '48px'
          }}>
            {mainServices.map((service, index) => (
              <div key={index} style={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '16px',
                padding: '32px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{
                    backgroundColor: '#dbeafe',
                    padding: '16px',
                    borderRadius: '12px'
                  }}>
                    <service.icon style={{ height: '32px', width: '32px', color: '#2563eb' }} />
                  </div>
                  <h3 style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    color: '#111827',
                    marginLeft: '16px',
                    margin: '0 0 0 16px'
                  }}>
                    {service.title}
                  </h3>
                </div>
                
                <p style={{
                  color: '#4b5563',
                  marginBottom: '24px',
                  fontSize: '16px',
                  lineHeight: '1.6'
                }}>
                  {service.description}
                </p>

                <div>
                  <h4 style={{
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '12px',
                    fontSize: '16px'
                  }}>Key Features:</h4>
                  <ul style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr',
                    gap: '8px',
                    listStyle: 'none',
                    padding: 0,
                    margin: 0
                  }}>
                    {service.features.map((feature, idx) => (
                      <li key={idx} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        color: '#4b5563',
                        fontSize: '14px'
                      }}>
                        <CheckIcon style={{ 
                          height: '16px', 
                          width: '16px', 
                          color: '#10b981', 
                          marginRight: '8px',
                          marginTop: '2px',
                          flexShrink: 0
                        }} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        background: 'linear-gradient(135deg, #059669, #10b981)',
        color: 'white',
        padding: '80px 16px'
      }}>
        <div style={{ 
          maxWidth: '1280px', 
          margin: '0 auto', 
          textAlign: 'center' 
        }}>
          <h2 style={{
            fontSize: 'clamp(2rem, 6vw, 3rem)',
            fontWeight: '900',
            marginBottom: '24px'
          }}>
            Ready to Transform Your SAP Landscape?
          </h2>
          <p style={{
            fontSize: '20px',
            marginBottom: '32px',
            opacity: 0.9
          }}>
            Let's discuss how these services can drive your digital transformation
          </p>
          <Link
            to="/contact"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'white',
              color: '#059669',
              padding: '16px 32px',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: '700',
              textDecoration: 'none',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            }}
          >
            Get Started Today
            <ArrowRightIcon style={{ marginLeft: '8px', height: '20px', width: '20px' }} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Services;