import { Link } from 'react-router-dom';
import {
  ServerIcon,
  CloudIcon,
  ChartBarIcon,
  CogIcon,
  ArrowRightIcon,
  CodeBracketIcon,
  CircleStackIcon,
  DevicePhoneMobileIcon,
  DocumentChartBarIcon,
  Cog6ToothIcon,
  CloudArrowUpIcon,
  UserIcon,
  AcademicCapIcon,
  TrophyIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { 
  LinkedinIcon 
} from 'lucide-react';
import './Home.css';

const Home: React.FC = () => {
  const services = [
    {
      icon: CodeBracketIcon,
      title: 'Custom SAP Development (ABAP, RICEF)',
      description: 'Custom ABAP programming, RICEF objects, reports, interfaces, conversions, enhancements, and forms.',
    },
    {
      icon: DevicePhoneMobileIcon,
      title: 'SAP Fiori and UI5 Development',
      description: 'Modern user interface development with SAP Fiori, SAPUI5, and responsive design for enhanced user experience.',
    },
    {
      icon: Cog6ToothIcon,
      title: 'SAP Integrations (Proxies, IDOCs, BAPIs)',
      description: 'Complex SAP integrations using web services, proxies, IDOCs, BAPIs, and third-party system connections.',
    },
    {
      icon: DocumentChartBarIcon,
      title: 'Advanced Reporting (CDS Views, AMDP, OData)',
      description: 'Real-time reporting solutions using CDS Views, AMDP, OData services, and advanced analytics.',
    },
    {
      icon: ServerIcon,
      title: 'Business Process Optimization (SD, MM, HR)',
      description: 'Optimization and customization of SAP modules including Sales & Distribution, Materials Management, and HR.',
    },
    {
      icon: CloudArrowUpIcon,
      title: 'S/4HANA Migrations & Cloud Readiness',
      description: 'Migration planning and execution from ECC to S/4HANA, cloud integration, and digital transformation.',
    },
  ];

  const technologies = [
    'SAP Fiori/UI5',
    'ABAP / ABAP OO',
    'CDS Views / AMDP',
    'OData & API',
    'SAP S/4HANA',
    'SAP ERP Modules (SD, MM, HR)',
    'Cloud Integration',
  ];

  const results = [
    {
      title: 'Manufacturing Workflow Optimization',
      description: 'Delivered user-friendly Fiori apps to streamline workflow for manufacturing clients.',
    },
    {
      title: 'Real-time Business Intelligence',
      description: 'Enabled real-time reporting using CDS Views and UI5 for instant business insights.',
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">🚀 SAP Solutions Expert Available</div>
          <h1 className="hero-title">
            <span className="highlight">Avyaan</span> SAP Consulting
          </h1>
          <p className="hero-subtitle">
            Experienced in SAP Consulting, Implementation, and Customization (Fiori, S/4HANA, ECC, and more)
          </p>
          <div className="hero-buttons">
            <Link to="/contact" className="hero-cta-button">
              Contact Me
              <ArrowRightIcon style={{ marginLeft: '8px', height: '20px', width: '20px' }} />
            </Link>
            <Link to="/contact" className="hero-secondary-button">
              Connect to explore how I can help in your SAP Journey
            </Link>
          </div>
        </div>
      </section>

      {/* What I Do Section */}
      <section className="services-section">
        <div className="section-header">
          <div className="section-tag">⚡ What I Do</div>
          <h2 className="section-title">SAP Expertise</h2>
          <p className="section-subtitle">
            Comprehensive SAP solutions from legacy ECC to modern S/4HANA. Specializing in ABAP development, Fiori/UI5, integrations, and digital transformation across all SAP modules (SD, MM, HR, FI/CO, and more).
          </p>
        </div>
        <div className="services-grid">
          {services.map((service, index) => (
            <div key={index} className="service-card">
              <div className="service-icon">
                <service.icon style={{ height: '32px', width: '32px' }} />
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-description">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About Me Section */}
      <section className="about-section">
        <div className="about-content">
          <div className="section-header">
            <div className="section-tag">👨‍💻 About Me</div>
            <h2 className="section-title">10+ Years of SAP Excellence</h2>
            <p className="section-subtitle">
              With 10+ years delivering comprehensive SAP solutions, I bring both technical and functional expertise to every project. Certified, client-focused, and always up to date with the latest SAP technologies—from ABAP and Fiori/UI5 to S/4HANA migrations and cloud integrations.
            </p>
          </div>
          
          <div className="linkedin-section">
            <a 
              href="https://www.linkedin.com/in/anju-k-3ba18465/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="linkedin-button"
            >
              <LinkedinIcon style={{ height: '24px', width: '24px' }} />
              Connect on LinkedIn
            </a>
          </div>

          <div className="technologies-grid">
            <h3 className="technologies-title">Tools & Technologies</h3>
            <div className="tech-list">
              {technologies.map((tech, index) => (
                <div key={index} className="tech-item">
                  <div className="tech-icon">
                    <AcademicCapIcon style={{ height: '24px', width: '24px' }} />
                  </div>
                  <span className="tech-name">{tech}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Client Results Section */}
      <section className="results-section">
        <div className="results-content">
          <div className="section-header">
            <div className="section-tag">🏆 Client Results</div>
            <h2 className="section-title">Proven Success</h2>
            <p className="section-subtitle">
              Trusted by leading organizations for comprehensive SAP digital transformation—from legacy system modernization to advanced Fiori/UI5 implementations.
            </p>
          </div>
          
          <div className="results-grid">
            {results.map((result, index) => (
              <div key={index} className="result-card">
                <div className="result-icon">
                  <TrophyIcon style={{ height: '32px', width: '32px' }} />
                </div>
                <h3 className="result-title">{result.title}</h3>
                <p className="result-description">{result.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Let's Connect</h2>
          <p className="cta-subtitle">
            Ready to modernize your SAP landscape? Let's discuss your digital transformation journey.
          </p>
          <Link to="/contact" className="cta-button">
            Send Message
            <ArrowRightIcon style={{ marginLeft: '8px', height: '20px', width: '20px' }} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
