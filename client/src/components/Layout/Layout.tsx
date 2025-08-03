import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      overflow: 'hidden',
      backgroundColor: '#f3f4f6',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Mobile sidebar */}
      <Transition show={sidebarOpen}>
        <div style={{
          position: 'fixed',
          top: '0',
          right: '0',
          bottom: '0',
          left: '0',
          display: 'flex',
          zIndex: '40'
        }}>
          <Transition.Child
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div style={{
              position: 'fixed',
              top: '0',
              right: '0',
              bottom: '0',
              left: '0',
              backgroundColor: 'rgba(75, 85, 99, 0.75)'
            }} onClick={() => setSidebarOpen(false)} />
          </Transition.Child>
          <Transition.Child
            enter="transition ease-in-out duration-300 transform"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in-out duration-300 transform"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div style={{
              position: 'relative',
              flex: '1',
              display: 'flex',
              flexDirection: 'column',
              maxWidth: '20rem',
              width: '100%',
              paddingTop: '20px',
              paddingBottom: '16px',
              backgroundColor: 'white'
            }}>
              <div style={{
                position: 'absolute',
                top: '0',
                right: '0',
                marginRight: '-48px',
                paddingTop: '8px'
              }}>
                <button
                  type="button"
                  style={{
                    marginLeft: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '40px',
                    width: '40px',
                    borderRadius: '50%',
                    outline: 'none',
                    border: 'none',
                    backgroundColor: 'transparent',
                    cursor: 'pointer'
                  }}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: '0' }}>Close sidebar</span>
                  <XMarkIcon style={{
                    height: '24px',
                    width: '24px',
                    color: 'white'
                  }} aria-hidden="true" />
                </button>
              </div>
              <Sidebar />
            </div>
          </Transition.Child>
          <div style={{
            flexShrink: '0',
            width: '56px'
          }} aria-hidden="true">
            {/* Dummy element to force sidebar to shrink to fit close icon */}
          </div>
        </div>
      </Transition>

      {/* Static sidebar for desktop */}
      <Sidebar />

      {/* Main content */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        width: '0',
        flex: '1',
        overflow: 'hidden',
        marginLeft: '256px'
      }}>
        <Header setSidebarOpen={setSidebarOpen} />
        <main style={{
          flex: '1',
          position: 'relative',
          overflowY: 'auto',
          outline: 'none'
        }}>
          <div style={{ paddingTop: '24px', paddingBottom: '24px' }}>
            <div style={{
              maxWidth: '80rem',
              margin: '0 auto',
              paddingLeft: '16px',
              paddingRight: '16px'
            }}>
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;