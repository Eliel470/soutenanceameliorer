import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { hotelService } from '../../services/hotelService';
import { 
  Hotel, 
  LayoutDashboard, 
  User, 
  LogOut, 
  PlusCircle, 
  Bed, 
  Settings,
  ChevronLeft,
  Search,
  CalendarCheck2,
  Building2,
  X,
  TrendingUp,
  ShieldAlert,
  CheckCircle,
  FileCheck,
  Wallet2,
  MessagesSquare
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { user, isAdmin, isGerant, logout } = useAuth();
  const [hasHotel, setHasHotel] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user?.role === 'gerant') {
      hotelService.getManagerHotels(user.id).then(hotels => {
        if (hotels.length > 0) setHasHotel(true);
      });
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      if (onClose) onClose();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: isAdmin ? '/admin/dashboard' : '/gerant/dashboard',
      roles: ['admin', 'gerant']
    },
    {
      title: 'Performance',
      icon: TrendingUp,
      path: isAdmin ? '/admin/dashboard/performance' : '/gerant/dashboard/analytics',
      roles: ['admin', 'gerant']
    },
    {
      title: 'Réservations',
      icon: CalendarCheck2,
      path: isAdmin ? '/admin/dashboard/reservations' : '/gerant/dashboard/reservations',
      roles: ['admin', 'gerant']
    },
    {
      title: 'Finances',
      icon: Wallet2,
      path: isAdmin ? '/admin/dashboard/finances' : '/gerant/dashboard/finances',
      roles: ['admin', 'gerant']
    },
    {
      title: 'Établissements',
      icon: isAdmin ? Building2 : Hotel,
      path: isAdmin ? '/admin/dashboard/hotels' : '/gerant/dashboard/hotels',
      roles: ['admin', 'gerant']
    },
    {
      title: 'Validation Gérants',
      icon: CheckCircle,
      path: '/admin/dashboard/partenaires',
      roles: ['admin']
    },
    {
      title: 'Gestion Rôles',
      icon: ShieldAlert,
      path: '/admin/dashboard/roles',
      roles: ['admin']
    },
    {
      title: 'Communication & IA',
      icon: MessagesSquare,
      path: '/gerant/dashboard/communication',
      roles: ['gerant']
    },
    {
      title: 'Ajout Hôtel',
      icon: PlusCircle,
      path: '/gerant/setup',
      roles: ['gerant'],
      isDisabled: (u: any) => (u?.role === 'gerant' && u?.verification_status !== 'verified')
    },
    {
      title: 'Mon Profil',
      icon: User,
      path: '/profile',
      roles: ['admin', 'gerant']
    }
  ];

  const isActive = (path: string, matchStarting?: string) => {
    if (matchStarting) {
      return location.pathname.startsWith(matchStarting);
    }
    return location.pathname === path;
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-border-base shrink-0">
      <div className="p-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" onClick={onClose}>
          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white/95 ring-1 ring-border-base/20 overflow-hidden transition-transform group-hover:rotate-12">
            <img
              src="/mes-images/Logo.png"
              alt="HôteEase logo"
              className="object-contain"
              width={32}
              height={32}
              style={{ minWidth: 32, minHeight: 32 }}
            />
          </div>
          <span className="text-lg font-black text-text-main tracking-tight italic">
            HôteEase
          </span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1.5 hover:bg-bg-base rounded-lg">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-grow px-4 space-y-1.5 mt-4 overflow-y-auto custom-scrollbar">
        {menuItems.map((item: any) => {
          if (item.roles && !item.roles.includes(user?.role || '')) return null;

          const disabled = item.isDisabled?.(user, hasHotel);
          const active = isActive(item.path, item.matchStarting);

          if (disabled) {
            return (
              <div
                key={item.path}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-gray-300 cursor-not-allowed opacity-60"
                title="Vérification requise"
              >
                <item.icon className="h-4 w-4 text-gray-300" />
                {item.title}
              </div>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                active 
                  ? 'bg-primary/10 text-primary shadow-sm' 
                  : 'text-text-muted hover:bg-bg-base hover:text-text-main'
              }`}
            >
              <item.icon className={`h-4 w-4 ${active ? 'text-primary' : 'text-text-muted/60'}`} />
              <span className="truncate">{item.title}</span>
              {active && (
                <motion.div 
                  layoutId="active-nav"
                  className="ml-auto w-1 h-5 bg-primary rounded-xl shadow-[0_0_8px_rgba(79,70,229,0.4)]"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-5 border-t border-border-base bg-bg-base/30 shrink-0">
        <div className="user-pill mb-4 flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-border-base">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-black text-[10px] uppercase">
            {user?.prenom?.[0]}{user?.nom?.[0]}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[9px] font-black text-text-main truncate uppercase tracking-tight">
              {user?.prenom} {user?.nom}
            </span>
            <span className="text-[8px] text-text-muted font-bold uppercase tracking-widest leading-none mt-0.5">
              {user?.role === 'admin' ? 'Coordinateur' : 'Partenaire Hôtelier'}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-4 py-3 text-[10px] font-black text-red-500 uppercase tracking-[0.15em] hover:bg-red-50 rounded-xl transition-all"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return SidebarContent;
};
