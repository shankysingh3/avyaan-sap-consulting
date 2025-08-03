import React, { useState } from 'react';
import {
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  ClockIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface ContactForm {
  name: string;
  email: string;
  company: string;
  phone: string;
  subject: string;
  message: string;
  projectType: string;
}

const Contact: React.FC = () => {
  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    company: '',
    phone: '',
    subject: '',
    message: '',
    projectType: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<ContactForm>>({});

  const projectTypes = [
    'SAP Implementation',
    'ABAP Development',
    'SAP HANA Migration',
    'S/4HANA Transformation',
    'SAP Fiori/UI5 Development',
    'SAP Support & Maintenance',
    'SAP Training',
    'Other',
  ];

  const contactInfo = [
    {
      icon: PhoneIcon,
      title: 'Phone',
      details: '+31 6 21491023',
      description: 'Mon-Fri 9:00 - 18:00 CET',
    },
    {
      icon: EnvelopeIcon,
      title: 'Email',
      details: 'info@avyaan.nl',
      description: 'We respond within 24 hours',
    },
    {
      icon: MapPinIcon,
      title: 'Location',
      details: 'Nieuwegein, Utrecht, Netherlands',
      description: 'On-site & remote services',
    },
    {
      icon: ClockIcon,
      title: 'Business Hours',
      details: 'Mon - Fri: 9:00 - 18:00',
      description: 'Central European Time',
    },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactForm]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ContactForm> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      // Here you would normally send the data to your backend
      // For now, we'll simulate a successful submission
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        subject: '',
        message: '',
        projectType: '',
      });
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{
          maxWidth: '500px',
          margin: '0 auto',
          textAlign: 'center',
          padding: '32px'
        }}>
          <div style={{
            backgroundColor: '#dcfce7',
            padding: '24px',
            borderRadius: '50%',
            width: '96px',
            height: '96px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px auto'
          }}>
            <CheckCircleIcon style={{ height: '48px', width: '48px', color: '#15803d' }} />
          </div>
          <h2 style={{
            fontSize: '36px',
            fontWeight: '900',
            color: '#111827',
            marginBottom: '16px'
          }}>
            Thank You!
          </h2>
          <p style={{
            color: '#4b5563',
            marginBottom: '24px',
            fontSize: '18px',
            lineHeight: '1.6'
          }}>
            Your message has been sent successfully. I'll get back to you within 24 hours.
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '700',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1e40af';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
            }}
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'white', fontFamily: 'Inter, sans-serif' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #2563eb, #1e40af)',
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
            Get in Touch
          </h1>
          <p style={{
            fontSize: '20px',
            maxWidth: '800px',
            margin: '0 auto',
            lineHeight: '1.6',
            opacity: 0.9
          }}>
            Ready to start your SAP project? Let's discuss your requirements 
            and explore how I can help transform your business.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: '64px'
          }}>
            {/* Contact Information */}
            <div>
              <h2 style={{
                fontSize: 'clamp(2rem, 6vw, 3rem)',
                fontWeight: '900',
                color: '#111827',
                marginBottom: '32px'
              }}>
                Let's Start a Conversation
              </h2>
              <p style={{
                fontSize: '18px',
                color: '#4b5563',
                marginBottom: '32px',
                lineHeight: '1.6'
              }}>
                Whether you're looking to implement SAP for the first time, need custom 
                development, or want to optimize your existing systems, I'm here to help. 
                Reach out to discuss your project requirements.
              </p>

              <div style={{ marginBottom: '32px' }}>
                {contactInfo.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    marginBottom: '24px'
                  }}>
                    <div style={{
                      backgroundColor: '#dbeafe',
                      padding: '12px',
                      borderRadius: '8px',
                      marginRight: '16px',
                      flexShrink: 0
                    }}>
                      <item.icon style={{ height: '24px', width: '24px', color: '#2563eb' }} />
                    </div>
                    <div>
                      <h3 style={{
                        fontWeight: '700',
                        color: '#111827',
                        marginBottom: '4px',
                        fontSize: '16px'
                      }}>
                        {item.title}
                      </h3>
                      <p style={{
                        color: '#111827',
                        fontWeight: '600',
                        marginBottom: '4px',
                        fontSize: '16px'
                      }}>
                        {item.details}
                      </p>
                      <p style={{
                        color: '#6b7280',
                        fontSize: '14px'
                      }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            {/* Contact Form */}
            <div style={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '16px',
              padding: '32px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '24px'
              }}>
                Send me a Message
              </h3>

              <form onSubmit={handleSubmit}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '24px',
                  marginBottom: '24px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.name ? '1px solid #ef4444' : '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                        outline: 'none',
                        transition: 'border-color 0.3s ease'
                      }}
                      placeholder="Your full name"
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = errors.name ? '#ef4444' : '#d1d5db';
                      }}
                    />
                    {errors.name && (
                      <p style={{
                        marginTop: '4px',
                        fontSize: '14px',
                        color: '#ef4444'
                      }}>
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.email ? '1px solid #ef4444' : '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                        outline: 'none',
                        transition: 'border-color 0.3s ease'
                      }}
                      placeholder="your@email.com"
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = errors.email ? '#ef4444' : '#d1d5db';
                      }}
                    />
                    {errors.email && (
                      <p style={{
                        marginTop: '4px',
                        fontSize: '14px',
                        color: '#ef4444'
                      }}>
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '24px',
                  marginBottom: '24px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Company
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                        outline: 'none',
                        transition: 'border-color 0.3s ease'
                      }}
                      placeholder="Your company name"
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#d1d5db';
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                        outline: 'none',
                        transition: 'border-color 0.3s ease'
                      }}
                      placeholder="+31 6 21491023"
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
                    Project Type
                  </label>
                  <select
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontFamily: 'Inter, sans-serif',
                      outline: 'none',
                      backgroundColor: 'white',
                      transition: 'border-color 0.3s ease'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#2563eb';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#d1d5db';
                    }}
                  >
                    <option value="">Select project type</option>
                    {projectTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: errors.subject ? '1px solid #ef4444' : '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontFamily: 'Inter, sans-serif',
                      outline: 'none',
                      transition: 'border-color 0.3s ease'
                    }}
                    placeholder="Brief subject of your inquiry"
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#2563eb';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.subject ? '#ef4444' : '#d1d5db';
                    }}
                  />
                  {errors.subject && (
                    <p style={{
                      marginTop: '4px',
                      fontSize: '14px',
                      color: '#ef4444'
                    }}>
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Message *
                  </label>
                  <textarea
                    name="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: errors.message ? '1px solid #ef4444' : '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontFamily: 'Inter, sans-serif',
                      outline: 'none',
                      resize: 'vertical',
                      transition: 'border-color 0.3s ease'
                    }}
                    placeholder="Please describe your project requirements, timeline, and any specific questions you have..."
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#2563eb';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.message ? '#ef4444' : '#d1d5db';
                    }}
                  />
                  {errors.message && (
                    <p style={{
                      marginTop: '4px',
                      fontSize: '14px',
                      color: '#ef4444'
                    }}>
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: '100%',
                    backgroundColor: isSubmitting ? '#9ca3af' : '#2563eb',
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '700',
                    border: 'none',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.backgroundColor = '#1e40af';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.backgroundColor = '#2563eb';
                    }
                  }}
                >
                  {isSubmitting ? (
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
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <PaperAirplaneIcon style={{ marginLeft: '8px', height: '20px', width: '20px' }} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{ padding: '80px 16px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 6vw, 3rem)',
              fontWeight: '900',
              color: '#111827',
              marginBottom: '16px'
            }}>
              Frequently Asked Questions
            </h2>
            <p style={{
              fontSize: '20px',
              color: '#6b7280'
            }}>
              Common questions about my SAP consulting services
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '32px'
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '12px'
              }}>
                How long does a typical SAP implementation take?
              </h3>
              <p style={{
                color: '#4b5563',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: '0'
              }}>
                Project timelines vary based on scope and complexity. A basic implementation 
                might take 3-6 months, while enterprise-wide transformations can take 12-18 months. 
                I'll provide a detailed timeline during our initial consultation.
              </p>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '12px'
              }}>
                Do you offer remote consulting services?
              </h3>
              <p style={{
                color: '#4b5563',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: '0'
              }}>
                Yes, I provide both on-site and remote consulting services across the Netherlands 
                and Europe. Many projects can be completed entirely remotely, with periodic 
                on-site visits as needed.
              </p>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '12px'
              }}>
                What's included in the free consultation?
              </h3>
              <p style={{
                color: '#4b5563',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: '0'
              }}>
                The 30-minute consultation includes requirements analysis, solution discussion, 
                timeline estimation, and next steps. It's completely free with no obligations 
                to proceed.
              </p>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '12px'
              }}>
                Do you provide post-implementation support?
              </h3>
              <p style={{
                color: '#4b5563',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: '0'
              }}>
                Absolutely. I offer various support packages including maintenance, 
                troubleshooting, user training, and system optimization to ensure 
                your SAP investment continues to deliver value.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Add spinner animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Contact;