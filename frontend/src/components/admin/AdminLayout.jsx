import { useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useStateContext } from "../../contexts/ContextProvider";
import axiosClient from "../../services/axios";
import toast from "react-hot-toast";
import {
  HomeIcon, AcademicCapIcon, UserGroupIcon, RectangleStackIcon,
  UserCircleIcon, ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon,
  BellIcon, ChevronDownIcon, Cog6ToothIcon, ChartBarIcon,
  UsersIcon, CalendarDaysIcon, MoonIcon, SunIcon, TrophyIcon, BanknotesIcon,
  QuestionMarkCircleIcon, EnvelopeIcon,
} from "@heroicons/react/24/outline";
import {
  HomeIcon as HomeIconSolid,
  AcademicCapIcon as AcademicCapIconSolid,
  UserGroupIcon as UserGroupIconSolid,
  RectangleStackIcon as RectangleStackIconSolid,
  ChartBarIcon as ChartBarIconSolid,
  UsersIcon as UsersIconSolid,
  CalendarDaysIcon as CalendarDaysIconSolid,
  TrophyIcon as TrophyIconSolid,
  BanknotesIcon as BanknotesIconSolid,
  QuestionMarkCircleIcon as QuestionMarkCircleIconSolid,
  EnvelopeIcon as EnvelopeIconSolid,
} from "@heroicons/react/24/solid";
import ThemeContext from "../../contexts/ThemeContext";
import { UnreadProvider, useUnread } from "../../contexts/UnreadContext"; // ← VAOVAO

const NAV_ITEMS = [
  { label: "Tableau de bord",  to: "/admin",               icon: HomeIcon,            iconActive: HomeIconSolid,            end: true },
  { label: "Années scolaires", to: "/admin/academic-years", icon: CalendarDaysIcon,   iconActive: CalendarDaysIconSolid },
  { label: "Élèves",           to: "/admin/students",       icon: UserGroupIcon,      iconActive: UserGroupIconSolid },
  { label: "Parents",          to: "/admin/parents",        icon: UsersIcon,          iconActive: UsersIconSolid },
  { label: "Enseignants",      to: "/admin/teachers",       icon: UserGroupIcon,      iconActive: UserGroupIconSolid },
  { label: "Classes",          to: "/admin/classes",        icon: RectangleStackIcon, iconActive: RectangleStackIconSolid },
  { label: "Schedules",        to: "/admin/schedules",      icon: CalendarDaysIcon,   iconActive: CalendarDaysIconSolid },
  { label: "Grades",           to: "/admin/grades",         icon: TrophyIcon,         iconActive: TrophyIconSolid },
  { label: "Bulletins",        to: "/admin/bulletins",      icon: AcademicCapIcon,    iconActive: AcademicCapIconSolid },
  { label: "Absences",         to: "/admin/absances",       icon: CalendarDaysIcon,   iconActive: CalendarDaysIconSolid },
  {
    label: "Finance",
    icon: BanknotesIcon,
    iconActive: BanknotesIconSolid,
    children: [
      { label: "Vue d'ensemble", to: "/admin/finance" },
      { label: "Tarifs",         to: "/admin/fees" },
      { label: "Paiements",      to: "/admin/payments" },
    ],
  },
  { label: "Statistiques", to: "/admin/statistics", icon: ChartBarIcon,         iconActive: ChartBarIconSolid },
  { label: "FAQ",          to: "/admin/faqs",        icon: QuestionMarkCircleIcon, iconActive: QuestionMarkCircleIconSolid },
  { label: "Messages",     to: "/admin/contacts",    icon: EnvelopeIcon,         iconActive: EnvelopeIconSolid },
];

const navCls = (isActive) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
  ${isActive
    ? "bg-primary text-primary-content shadow-md shadow-primary/25"
    : "text-base-content/70 hover:bg-base-200 hover:text-base-content"}`;

// ── NavSubmenu ────────────────────────────────────────────────────────────────
function NavSubmenu({ item, onClose }) {
  const location = useLocation();
  const isAnyChildActive = item.children.some(c => location.pathname.startsWith(c.to));
  const [open, setOpen] = useState(isAnyChildActive);

  useEffect(() => {
    if (isAnyChildActive) setOpen(true);
  }, [location.pathname]);

  const ParentIcon = isAnyChildActive ? item.iconActive : item.icon;

  return (
    <div>
      <button onClick={() => setOpen(o => !o)} className={`w-full ${navCls(isAnyChildActive)}`}>
        <ParentIcon className="h-5 w-5 shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDownIcon className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="ml-3 pl-3 border-l-2 border-base-300 mt-1 space-y-0.5">
          {item.children.map(child => (
            <NavLink key={child.to} to={child.to} onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                ${isActive ? "text-primary font-semibold bg-primary/10" : "text-base-content/60 hover:text-base-content hover:bg-base-200"}`
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-40 shrink-0" />
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

// ── AvatarInitials ────────────────────────────────────────────────────────────
function AvatarInitials({ name, size = "sm" }) {
  const initials = name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "AD";
  const sizeClass = size === "lg" ? "w-10 h-10 text-sm" : size === "xl" ? "w-12 h-12 text-base" : "w-8 h-8 text-xs";
  return (
    <div className={`rounded-xl ${sizeClass} bg-primary text-primary-content font-bold flex items-center justify-center shrink-0`}>
      {initials}
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ open, onClose, currentUser }) {
  const { unreadCount } = useUnread(); // ← avy amin'ny context, tsy prop intsony
  const [settings, setSettings] = useState({});

  useEffect(() => {
    axiosClient.get('/settings')
      .then(({ data }) => setSettings(data))
      .catch(err => console.error('Failed to fetch settings:', err));
  }, []);

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}
      <aside className={`
        fixed top-0 left-0 h-full z-30 flex flex-col
        w-64 bg-base-100 border-r border-base-200 shadow-xl
        transition-transform duration-300 ease-in-out
        ${open ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:shadow-none
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-2 border-b border-base-200">
          <Link to="/admin" className="flex items-center gap-2" onClick={onClose}>
            <img src={`http://localhost:8000${settings.school_logo || '/images/logo.png'}`}
              alt="Logo" className="w-12 h-12 object-contain rounded-lg" />
            <div>
              <p className="font-extrabold text-sm leading-none">{settings.school_name}</p>
              <p className="text-xs text-base-content/40 leading-none mt-0.5">{currentUser.name}</p>
            </div>
          </Link>
          <button onClick={onClose} className="btn btn-ghost btn-xs btn-circle lg:hidden">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="text-xs font-semibold text-base-content/30 uppercase tracking-widest px-3 mb-3">
            Menu principal
          </p>
          {NAV_ITEMS.map(item =>
            item.children ? (
              <NavSubmenu key={item.label} item={item} onClose={onClose} />
            ) : (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={onClose}
                className={({ isActive }) => navCls(isActive)}
              >
                {({ isActive }) => (
                  <>
                    {isActive
                      ? <item.iconActive className="h-5 w-5 shrink-0" />
                      : <item.icon className="h-5 w-5 shrink-0" />
                    }
                    <span className="flex-1">{item.label}</span>
                    {/* Badge Messages */}
                    {item.to === '/admin/contacts' && unreadCount > 0 && (
                      <span className="badge badge-error badge-sm text-white font-bold min-w-[20px]">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          )}

          <div className="pt-4">
            <p className="text-xs font-semibold text-base-content/30 uppercase tracking-widest px-3 mb-3">
              Compte
            </p>
            <NavLink to="/admin/profile" onClick={onClose} className={({ isActive }) => navCls(isActive)}>
              {() => <><UserCircleIcon className="h-5 w-5 shrink-0" />Mon profil</>}
            </NavLink>
            <NavLink to="/admin/settings" onClick={onClose} className={({ isActive }) => navCls(isActive)}>
              {() => <><Cog6ToothIcon className="h-5 w-5 shrink-0" />Paramètres</>}
            </NavLink>
          </div>
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-base-200">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-base-200/60">
            {currentUser?.avatar
              ? <img src={`http://localhost:8000/storage/${currentUser.avatar}`} alt="avatar" className="w-8 h-8 rounded-xl object-cover" />
              : <AvatarInitials name={currentUser?.name} />
            }
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{currentUser?.name || "Admin"}</p>
              <p className="text-xs text-base-content/40 truncate">{currentUser?.email}</p>
            </div>
            <div className="badge badge-primary badge-xs">{currentUser?.role}</div>
          </div>
        </div>
      </aside>
    </>
  );
}

// ── Topbar ────────────────────────────────────────────────────────────────────
function Topbar({ onMenuClick, currentUser, onLogout }) {
  const { unreadCount } = useUnread(); // ← avy amin'ny context, tsy prop intsony
  const [dropOpen, setDropOpen]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();

  const getPageTitle = () => {
    for (const item of NAV_ITEMS) {
      if (item.children) {
        const child = item.children.find(c => location.pathname.startsWith(c.to));
        if (child) return `${item.label} — ${child.label}`;
      } else {
        const match = item.end
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);
        if (match) return item.label;
      }
    }
    return "Administration";
  };

  return (
    <header className="h-16 bg-base-100 border-b border-base-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10">
      {/* LEFT */}
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="btn btn-ghost btn-sm btn-circle lg:hidden">
          <Bars3Icon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-bold text-base leading-none">{getPageTitle()}</h1>
          <p className="text-xs text-base-content/40 leading-none mt-0.5">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2">
        <button onClick={toggleTheme} className="btn btn-ghost btn-circle btn-sm">
          {theme === "light" ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
        </button>

        {/* Bell */}
        <div className="relative">
          <button className="btn btn-ghost btn-sm btn-circle relative" onClick={() => setNotifOpen(v => !v)}>
            <BellIcon className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-error text-white text-[10px] font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 mt-2 w-72 bg-base-100 border border-base-200 rounded-2xl shadow-xl z-20 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-base-200">
                  <p className="font-semibold text-sm">Notifications</p>
                  {unreadCount > 0 && (
                    <span className="badge badge-error badge-sm">{unreadCount} non lu(s)</span>
                  )}
                </div>
                <div className="p-3">
                  {unreadCount > 0 ? (
                    <button
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-base-200 transition text-left"
                      onClick={() => { setNotifOpen(false); navigate('/admin/contacts'); }}
                    >
                      <div className="relative shrink-0">
                        <EnvelopeIcon className="h-8 w-8 text-primary" />
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-white text-[10px] font-bold">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {unreadCount} nouveau{unreadCount > 1 ? 'x' : ''} message{unreadCount > 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-base-content/50">Cliquez pour voir</p>
                      </div>
                    </button>
                  ) : (
                    <div className="text-center py-6 text-base-content/40">
                      <BellIcon className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Aucune notification</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Avatar dropdown */}
        <div className="relative">
          <button onClick={() => setDropOpen(v => !v)}
            className="flex items-center gap-2 btn btn-ghost btn-sm px-2 rounded-xl">
            {currentUser?.avatar
              ? <img src={`http://localhost:8000/storage/${currentUser.avatar}`} alt="avatar" className="w-8 h-8 rounded-xl object-cover" />
              : <AvatarInitials name={currentUser?.name} />
            }
            <span className="hidden sm:block text-sm font-medium max-w-28 truncate">{currentUser?.name}</span>
            <ChevronDownIcon className="h-3 w-3 opacity-50" />
          </button>
          {dropOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropOpen(false)} />
              <ul className="absolute right-0 mt-2 w-52 bg-base-100 border border-base-200 rounded-2xl shadow-xl z-20 overflow-hidden py-1">
                <li className="px-4 py-3 border-b border-base-200">
                  <p className="text-sm font-semibold truncate">{currentUser?.name}</p>
                  <p className="text-xs text-base-content/40 truncate">{currentUser?.email}</p>
                </li>
                <li>
                  <Link to="/admin/profile" onClick={() => setDropOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-base-200 transition-colors">
                    <UserCircleIcon className="h-4 w-4 opacity-50" /> Mon profil
                  </Link>
                </li>
                <li>
                  <Link to="/admin/settings" onClick={() => setDropOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-base-200 transition-colors">
                    <Cog6ToothIcon className="h-4 w-4 opacity-50" /> Paramètres
                  </Link>
                </li>
                <li className="border-t border-base-200 mt-1">
                  <button onClick={() => { setDropOpen(false); onLogout(); }}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors">
                    <ArrowRightOnRectangleIcon className="h-4 w-4" /> Se déconnecter
                  </button>
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ── AdminLayout ───────────────────────────────────────────────────────────────
function AdminLayoutInner() {
  const { currentUser, logout, setCurrentUser, userToken } = useStateContext();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try { await axiosClient.post("/logout"); } catch {}
    finally { logout(); toast.success("Déconnexion réussie"); navigate("/"); }
  };

  useEffect(() => {
    if (!userToken) { navigate('/login'); return; }
    if (currentUser?.role) { setLoading(false); return; }
    axiosClient.get('/me')
      .then(({ data }) => setCurrentUser(data))
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  if (currentUser?.role !== 'admin') return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card bg-base-100 shadow-xl p-8 text-center max-w-sm">
        <h2 className="text-2xl font-bold">Accès refusé</h2>
        <Link to="/" className="btn btn-primary mt-6 w-full">Retour à l'accueil</Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-base-200 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} currentUser={currentUser} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} currentUser={currentUser} onLogout={handleLogout} />
        <main className="flex-1 overflow-y-auto"><Outlet /></main>
      </div>
    </div>
  );
}

// ── Export default — wrapped amin'ny UnreadProvider ───────────────────────────
export default function AdminLayout() {
  return (
    <UnreadProvider>
      <AdminLayoutInner />
    </UnreadProvider>
  );
}