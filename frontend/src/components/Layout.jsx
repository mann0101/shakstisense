import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Core modules for academic project
  const menuItems = [
    { path: '/dashboard', label: 'Overview Dashboard', icon: '📊' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/costs', label: 'Cost Analysis', icon: '💰' },
    { path: '/alerts', label: 'Alerts', icon: '🚨' },
    { path: '/prediction', label: 'Prediction', icon: '🔮' },
  ];

  const isActive = (path) => location.pathname === path;
  const pageKey = `/${location.pathname.split('/')[1] || 'dashboard'}`;
  const pageBackgrounds = {
    '/dashboard': 'from-slate-950 via-slate-900 to-slate-950',
    '/analytics': 'from-emerald-950 via-slate-900 to-slate-950',
    '/costs': 'from-amber-950 via-slate-900 to-black',
    '/alerts': 'from-rose-950 via-slate-900 to-black',
    '/prediction': 'from-purple-950 via-slate-900 to-black',
  };
  const activeBackground = pageBackgrounds[pageKey] || 'from-slate-950 via-slate-900 to-black';

  return (
    <div className={`min-h-screen text-slate-50 relative overflow-hidden bg-gradient-to-br ${activeBackground}`}>
      <div className="glow-orb -top-10 -left-5" />
      <div className="glow-orb bottom-0 right-[-10%]" />

      {/* Top Navbar */}
      <nav className="bg-white/10 border-b border-white/10 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-md text-slate-200 hover:text-white hover:bg-white/10 lg:hidden transition"
              >
                <span className="sr-only">Open sidebar</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link to="/dashboard" className="flex items-center ml-4 lg:ml-0">
                <span className="text-2xl font-bold text-sky-200 tracking-tight">ShaktiSense</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {/* Search and settings removed - not relevant for academic project */}
            </div>
          </div>
        </div>
      </nav>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-950/70 border-r border-white/5 backdrop-blur-2xl transition-transform duration-300 ease-in-out lg:translate-x-0`}
        >
          <div className="h-full overflow-y-auto py-4">
            <nav className="space-y-1 px-3">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`menu-link flex items-center px-4 py-3 text-sm font-medium rounded-xl border border-transparent transition-all ${
                    isActive(item.path)
                      ? 'bg-white/15 text-sky-100 border-white/30'
                      : 'text-slate-200 hover:text-white hover:border-white/20'
                  }`}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setSidebarOpen(false);
                    }
                  }}
                >
                  <span className="mr-3 text-xl">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-gray-600 bg-opacity-75 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="p-6">
            <div className="max-w-7xl mx-auto page-shell space-y-6">
              {/* Breadcrumbs */}
              <nav className="mb-4" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2 text-sm text-slate-300">
                  <li>
                    <Link to="/dashboard" className="hover:text-white transition-colors">
                      Home
                    </Link>
                  </li>
                  {location.pathname !== '/dashboard' && (
                    <>
                      <li>/</li>
                      <li className="text-white capitalize">
                        {location.pathname.split('/').pop()}
                      </li>
                    </>
                  )}
                </ol>
              </nav>
              <div className="content-fade">{children}</div>
            </div>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950/70 border-t border-white/5 mt-auto backdrop-blur-xl text-slate-200">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-300">
              Academic Project - Solar Microgrid Monitoring System
            </p>
            <p className="text-sm text-slate-300">
              ShaktiSense - Solar Microgrid Monitoring System
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

