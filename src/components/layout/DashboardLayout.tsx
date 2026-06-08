import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Hotel } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { NotificationCenter } from '../NotificationCenter';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const isDashboardRole = user?.role === 'admin' || user?.role === 'gerant';
  const isDashboard = location.pathname.startsWith('/admin') || 
                     location.pathname.startsWith('/gerant') ||
                     (isDashboardRole && (
                       location.pathname.startsWith('/hotels') || 
                       location.pathname.startsWith('/profile') ||
                       location.pathname.startsWith('/my-reservations')
                     ));

  if (!isDashboard) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow pt-16">
          {children}
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="h-screen bg-bg-base flex font-sans overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white shadow-sm z-50">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <>
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
          />
          <div 
            className="fixed inset-y-0 left-0 w-64 bg-white z-[70] lg:hidden shadow-2xl"
          >
            <Sidebar onClose={() => setIsSidebarOpen(false)} />
          </div>
        </>
      )}

      <div className="flex-grow flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-border-base flex items-center justify-between px-6 sticky top-0 z-40 shrink-0">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 group cursor-pointer" onClick={() => navigate('/')}>
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white/95 ring-1 ring-border-base/20 overflow-hidden group-hover:scale-110 transition-transform">
                  <img src="/mes-images/Logo.png" alt="HôteEase logo" className="h-8 w-8 object-contain" />
                </div>
                <span className="text-lg font-extrabold text-text-main tracking-tight italic">HôteEase</span>
              </div>
              <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10">
                <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                  {user?.role === 'admin' ? 'Espace Administrateur' : 'Extranet Partenaire'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <NotificationCenter />
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 hover:bg-bg-base rounded-xl transition-colors"
              >
                {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
        </header>
        <div className="flex-grow overflow-y-auto">
          <main className="p-4 md:p-8 lg:p-10">
            {children}
          </main>
        <footer className="px-4 md:px-8 lg:px-10 py-6 border-t border-border-base text-[10px] font-black text-text-muted uppercase tracking-widest flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
          <span className="text-center sm:text-left">&copy; 2026 HôteEase / Soutenance SIL</span>
          <div className="flex items-center gap-4">
             <span className="hidden sm:inline">GASA-UATM</span>
             <span className="text-primary font-black">v1.0</span>
          </div>
        </footer>
      </div>
    </div>
  </div>
);
};
