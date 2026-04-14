import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";
import axiosClient from "../services/axios";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  UserIcon, ArrowRightOnRectangleIcon, HomeIcon,
  AcademicCapIcon, UsersIcon, ClipboardDocumentListIcon,
  CalendarDaysIcon, MoonIcon, SunIcon, Bars3Icon,
  DocumentTextIcon, BanknotesIcon, XMarkIcon,
  QuestionMarkCircleIcon, EnvelopeIcon,
} from "@heroicons/react/24/outline";
import ThemeContext from "../contexts/ThemeContext";

export default function DefaultLayout() {
  const { currentUser, logout, userToken } = useStateContext();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [settings, setSettings] = useState({});
  const [scrolled, setScrolled] = useState(false);

  const role = currentUser?.role;
  const isSuperAdmin = role === 'superadmin';

  const dashboardPath = {
    admin: "/admin",
    teacher: "/teacher-dashboard",
    student: "/student-dashboard",
    parent: "/parent-dashboard",
  }[role] || "/";

  // Navigation items for logged-in users (by role)
  const NAV_ITEMS = {
    admin: [
      { label: "Tableau de bord", path: "/admin", icon: HomeIcon },
    ],
    teacher: [
      { label: "Mes classes", path: "/my-classes", icon: AcademicCapIcon },
      { label: "Mes élèves", path: "/my-students", icon: UsersIcon },
      { label: "Notes", path: "/grades-manage", icon: ClipboardDocumentListIcon },
      { label: "Bulletins", path: "/bulletins", icon: ClipboardDocumentListIcon },
      { label: "Absences", path: "/my-student-absances", icon: CalendarDaysIcon },
    ],
    student: [
      { label: "Ma classe", path: "/my-classe", icon: AcademicCapIcon },
      { label: "Mes notes", path: "/my-grades", icon: ClipboardDocumentListIcon },
      { label: "Emploi du temps", path: "/my-schedule", icon: CalendarDaysIcon },
      { label: "Bulletin", path: "/bulletin", icon: DocumentTextIcon },
      { label: "Absences", path: "/student-absances", icon: CalendarDaysIcon },
    ],
    parent: [
      { label: "Mes enfants", path: "/my-children", icon: UsersIcon },
      { label: "Notes", path: "/children-grades", icon: ClipboardDocumentListIcon },
      { label: "Emploi du temps", path: "/children-schedule", icon: CalendarDaysIcon },
      { label: "Bulletins", path: "/children-bulletins", icon: DocumentTextIcon },
      { label: "Finances", path: "/my-finance", icon: BanknotesIcon },
      { label: "Absences", path: "/parent-absances", icon: CalendarDaysIcon },
    ],
  };

  // Public navigation items for non-authenticated users
  const PUBLIC_NAV_ITEMS = [
    { label: "Accueil", path: "/", icon: HomeIcon, isHash: false },
    { label: "Fonctionnalités", path: "/#fonctionnalites", icon: AcademicCapIcon, isHash: true },
    { label: "Tarifs", path: "/#tarifs", icon: BanknotesIcon, isHash: true },
    { label: "FAQ", path: "/faq", icon: QuestionMarkCircleIcon, isHash: false },
    { label: "Contact", path: "/contact", icon: EnvelopeIcon, isHash: false },
  ];

  const handleLogout = async (e) => {
    e?.preventDefault?.();
    try { await axiosClient.post("/logout"); }
    catch { toast.error("Échec de la déconnexion"); }
    finally { logout(); navigate("/"); }
  };

  useEffect(() => {
    if (isSuperAdmin) return;
    axiosClient.get('/settings')
      .then(({ data }) => setSettings(data))
      .catch(err => console.error('Failed to fetch settings:', err));
  }, [isSuperAdmin]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onClickOutside = (e) => {
      if (!e.target.closest('.sl-avatar-wrap')) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [dropdownOpen]);

  const logoSrc = isSuperAdmin
    ? '/logo2.png'
    : settings.school_logo
      ? `http://localhost:8000${settings.school_logo}`
      : '/logo2.png';

  const schoolName = isSuperAdmin
    ? 'SchoolSaaS MG'
    : (settings.school_name || 'SchoolPro');

  const isDark = theme === 'dark';

  return (
    <>
      {/* ── GLOBAL STYLES ────────────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap');

        :root {
          --nav-h: 64px;
          --brand: #2563EB;
          --brand-light: #EFF6FF;
          --brand-dark: #1D4ED8;
          --accent: #0EA5E9;
          --success: #10B981;
          --warn: #F59E0B;
          --danger: #EF4444;
          --radius: 10px;
          --transition: 220ms cubic-bezier(.4,0,.2,1);
        }

        * { font-family: 'Plus Jakarta Sans', sans-serif; }

        /* Scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 99px; }

        /* ── NAVBAR ── */
        .sl-navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          height: var(--nav-h);
          display: flex; align-items: center;
          padding: 0 2rem;
          transition: background var(--transition), box-shadow var(--transition);
        }
        .sl-navbar.scrolled {
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(16px) saturate(180%);
          box-shadow: 0 1px 0 rgba(0,0,0,0.07), 0 4px 24px rgba(0,0,0,0.06);
        }
        .sl-navbar.transparent {
          background: rgba(255,255,255,0.6);
          backdrop-filter: blur(12px);
        }
        .dark .sl-navbar.scrolled {
          background: rgba(15,23,42,0.92);
          box-shadow: 0 1px 0 rgba(255,255,255,0.06), 0 4px 24px rgba(0,0,0,0.3);
        }
        .dark .sl-navbar.transparent {
          background: rgba(15,23,42,0.55);
        }

        /* Logo */
        .sl-logo-text {
          font-family: 'Instrument Serif', serif;
          font-size: 1.25rem;
          font-weight: 400;
          letter-spacing: -0.01em;
          color: #0F172A;
          transition: color var(--transition);
        }
        .dark .sl-logo-text { color: #F1F5F9; }
        .sl-logo-badge {
          font-size: 0.6rem; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; padding: 2px 7px; border-radius: 99px;
          background: var(--brand); color: #fff;
          margin-left: 6px; vertical-align: middle;
        }

        /* Nav links */
        .sl-nav-link {
          position: relative;
          display: flex; align-items: center; gap: 6px;
          padding: 6px 12px; border-radius: 8px;
          font-size: 0.875rem; font-weight: 500;
          color: #475569;
          transition: color var(--transition), background var(--transition);
          white-space: nowrap;
        }
        .sl-nav-link:hover { color: #0F172A; background: #F1F5F9; }
        .dark .sl-nav-link { color: #94A3B8; }
        .dark .sl-nav-link:hover { color: #F1F5F9; background: rgba(255,255,255,0.07); }

        .sl-nav-link.active {
          color: var(--brand);
          background: var(--brand-light);
          font-weight: 600;
        }
        .dark .sl-nav-link.active {
          color: #93C5FD;
          background: rgba(37,99,235,0.15);
        }
        .sl-nav-link.active::after {
          content: '';
          position: absolute; bottom: -1px; left: 50%; transform: translateX(-50%);
          width: 20px; height: 2px; border-radius: 99px;
          background: var(--brand);
        }

        /* Avatar */
        .sl-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          object-fit: cover;
          border: 2px solid transparent;
          box-shadow: 0 0 0 2px var(--brand);
          transition: box-shadow var(--transition);
          cursor: pointer;
        }
        .sl-avatar:hover { box-shadow: 0 0 0 3px var(--brand-dark); }

        /* Dropdown */
        .sl-dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          min-width: 200px;
          background: #fff;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06);
          padding: 6px;
          opacity: 0; visibility: hidden; transform: translateY(-6px);
          transition: opacity var(--transition), transform var(--transition), visibility var(--transition);
          pointer-events: none;
        }
        .dark .sl-dropdown {
          background: #1E293B;
          border-color: rgba(255,255,255,0.08);
          box-shadow: 0 10px 40px rgba(0,0,0,0.4);
        }
        .sl-dropdown.open {
          opacity: 1; visibility: visible; transform: translateY(0);
          pointer-events: auto;
        }
        .sl-dropdown-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 12px; border-radius: 8px;
          font-size: 0.875rem; font-weight: 500; color: #334155;
          transition: background var(--transition), color var(--transition);
          cursor: pointer; border: none; background: none; width: 100%;
          text-decoration: none;
        }
        .sl-dropdown-item:hover { background: #F8FAFC; color: #0F172A; }
        .dark .sl-dropdown-item { color: #CBD5E1; }
        .dark .sl-dropdown-item:hover { background: rgba(255,255,255,0.06); color: #F1F5F9; }
        .sl-dropdown-item.danger { color: var(--danger); }
        .sl-dropdown-item.danger:hover { background: #FEF2F2; color: #DC2626; }
        .dark .sl-dropdown-item.danger:hover { background: rgba(239,68,68,0.1); }
        .sl-dropdown-divider {
          height: 1px; background: #E2E8F0; margin: 4px 0;
        }
        .dark .sl-dropdown-divider { background: rgba(255,255,255,0.07); }

        /* Icon button */
        .sl-icon-btn {
          display: flex; align-items: center; justify-content: center;
          width: 36px; height: 36px; border-radius: 8px;
          border: none; cursor: pointer;
          background: transparent; color: #64748B;
          transition: background var(--transition), color var(--transition);
        }
        .sl-icon-btn:hover { background: #F1F5F9; color: #0F172A; }
        .dark .sl-icon-btn { color: #94A3B8; }
        .dark .sl-icon-btn:hover { background: rgba(255,255,255,0.08); color: #F1F5F9; }

        /* SuperAdmin pill */
        .sl-superadmin-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 99px;
          background: linear-gradient(135deg, #EF4444, #DC2626);
          color: #fff; font-size: 0.75rem; font-weight: 700;
          letter-spacing: 0.04em; text-transform: uppercase;
          box-shadow: 0 2px 8px rgba(239,68,68,0.35);
          text-decoration: none;
          transition: box-shadow var(--transition), transform var(--transition);
        }
        .sl-superadmin-pill:hover { box-shadow: 0 4px 16px rgba(239,68,68,0.45); transform: translateY(-1px); }

        /* Login btn */
        .sl-login-btn {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 18px; border-radius: 8px;
          background: var(--brand);
          color: #fff; font-size: 0.875rem; font-weight: 600;
          text-decoration: none;
          transition: background var(--transition), box-shadow var(--transition), transform var(--transition);
          box-shadow: 0 2px 8px rgba(37,99,235,0.3);
        }
        .sl-login-btn:hover {
          background: var(--brand-dark);
          box-shadow: 0 4px 16px rgba(37,99,235,0.4);
          transform: translateY(-1px);
        }

        /* ── MOBILE DRAWER ── */
        .sl-drawer-overlay {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(0,0,0,0.4);
          backdrop-filter: blur(4px);
          opacity: 0; visibility: hidden;
          transition: opacity 300ms ease, visibility 300ms ease;
        }
        .sl-drawer-overlay.open { opacity: 1; visibility: visible; }

        .sl-drawer {
          position: fixed; top: 0; right: 0; bottom: 0; z-index: 201;
          width: 280px;
          background: #fff;
          box-shadow: -8px 0 40px rgba(0,0,0,0.15);
          transform: translateX(100%);
          transition: transform 300ms cubic-bezier(.4,0,.2,1);
          display: flex; flex-direction: column;
          overflow-y: auto;
        }
        .dark .sl-drawer { background: #0F172A; }
        .sl-drawer.open { transform: translateX(0); }

        .sl-drawer-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 20px 16px;
          border-bottom: 1px solid #F1F5F9;
        }
        .dark .sl-drawer-header { border-color: rgba(255,255,255,0.07); }

        .sl-drawer-link {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 14px; border-radius: 10px; margin: 2px 0;
          font-size: 0.9rem; font-weight: 500; color: #475569;
          text-decoration: none;
          transition: background var(--transition), color var(--transition);
        }
        .sl-drawer-link:hover, .sl-drawer-link.active {
          background: var(--brand-light); color: var(--brand);
        }
        .dark .sl-drawer-link { color: #94A3B8; }
        .dark .sl-drawer-link:hover, .dark .sl-drawer-link.active {
          background: rgba(37,99,235,0.12); color: #93C5FD;
        }
        .sl-drawer-link svg { width: 18px; height: 18px; flex-shrink: 0; }

        /* Role badge in drawer */
        .sl-role-badge {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; padding: 2px 8px; border-radius: 99px;
          background: #EFF6FF; color: var(--brand);
        }
        .dark .sl-role-badge { background: rgba(37,99,235,0.15); color: #93C5FD; }

        /* ── MAIN ── */
        .sl-main {
          min-height: 100vh;
          padding-top: var(--nav-h);
          background: #F8FAFC;
        }
        .dark .sl-main { background: #0B1120; }

        /* ── FOOTER ── */
        .sl-footer {
          background: #fff;
          border-top: 1px solid #E2E8F0;
          padding: 56px 0 32px;
        }
        .dark .sl-footer {
          background: #0F172A;
          border-color: rgba(255,255,255,0.06);
        }
        .sl-footer-brand { font-family: 'Instrument Serif', serif; font-size: 1.1rem; color: #0F172A; }
        .dark .sl-footer-brand { color: #F1F5F9; }
        .sl-footer-desc { font-size: 0.825rem; color: #94A3B8; margin-top: 8px; line-height: 1.6; max-width: 200px; }
        .sl-footer-heading { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #94A3B8; margin-bottom: 14px; }
        .sl-footer-link {
          display: block; font-size: 0.85rem; color: #64748B;
          text-decoration: none; margin-bottom: 8px;
          transition: color var(--transition);
        }
        .sl-footer-link:hover { color: var(--brand); }
        .dark .sl-footer-link { color: #64748B; }
        .dark .sl-footer-link:hover { color: #93C5FD; }
        .sl-footer-copy { font-size: 0.775rem; color: #CBD5E1; }
        .dark .sl-footer-copy { color: #334155; }

        /* Divider line in nav */
        .sl-nav-divider { width: 1px; height: 20px; background: #E2E8F0; margin: 0 8px; }
        .dark .sl-nav-divider { background: rgba(255,255,255,0.1); }

        /* User info in dropdown */
        .sl-user-info {
          padding: 10px 12px 8px;
          border-bottom: 1px solid #E2E8F0;
          margin-bottom: 4px;
        }
        .dark .sl-user-info { border-color: rgba(255,255,255,0.07); }
        .sl-user-name { font-size: 0.875rem; font-weight: 600; color: #0F172A; }
        .dark .sl-user-name { color: #F1F5F9; }
        .sl-user-role { font-size: 0.75rem; color: #94A3B8; margin-top: 1px; }
        @media (min-width: 1024px) {
          .mobile-only {
            display: none;
          }
        }
      `}</style>

      <div className={isDark ? 'dark' : ''}>

        {/* ── NAVBAR ───────────────────────────────────────────────── */}
        <nav className={`sl-navbar ${scrolled ? 'scrolled' : 'transparent'}`}>

          {/* LEFT — Logo */}
          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Link to={isSuperAdmin ? '/superadmin' : '/'} style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
              <img src={logoSrc} alt="Logo"
                style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8 }} />
              <span className="sl-logo-text">
                {schoolName}
                {isSuperAdmin && <span className="sl-logo-badge">SA</span>}
              </span>
            </Link>
          </div>

          {/* CENTER — Nav links (desktop) */}
          <div className="hidden lg:flex" style={{ alignItems: 'center', gap: 2 }}>
            {currentUser && userToken && !isSuperAdmin ? (
              NAV_ITEMS[role]?.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.path} to={item.path}
                    className={({ isActive }) => `sl-nav-link${isActive ? ' active' : ''}`}>
                    <Icon style={{ width: 16, height: 16 }} />
                    {item.label}
                  </NavLink>
                );
              })
            ) : (
              PUBLIC_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                if (item.isHash) {
                  return (
                    <a key={item.path} href={item.path} className="sl-nav-link">
                      <Icon style={{ width: 16, height: 16 }} />
                      {item.label}
                    </a>
                  );
                }
                return (
                  <NavLink key={item.path} to={item.path}
                    className={({ isActive }) => `sl-nav-link${isActive ? ' active' : ''}`}>
                    <Icon style={{ width: 16, height: 16 }} />
                    {item.label}
                  </NavLink>
                );
              })
            )}
          </div>

          {/* RIGHT — Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'flex-end' }}>

            {/* Theme toggle */}
            <button className="sl-icon-btn" onClick={toggleTheme} title="Changer le thème">
              {isDark
                ? <SunIcon style={{ width: 18, height: 18 }} />
                : <MoonIcon style={{ width: 18, height: 18 }} />}
            </button>

            {currentUser && userToken ? (
              <>
                {isSuperAdmin && (
                  <Link to="/superadmin" className="sl-superadmin-pill hidden sm:flex">
                    ⚡ Super Admin
                  </Link>
                )}

                <div className="sl-nav-divider hidden sm:block" />

                {/* Avatar + dropdown */}
                <div className="sl-avatar-wrap" style={{ position: 'relative' }}>
                  <img
                    src={currentUser?.avatar
                      ? `http://localhost:8000/storage/${currentUser.avatar}`
                      : '/pdp.png'}
                    alt="avatar"
                    className="sl-avatar"
                    onClick={() => setDropdownOpen(prev => !prev)}
                  />
                  <div className={`sl-dropdown${dropdownOpen ? ' open' : ''}`}>
                    <div className="sl-user-info">
                      <div className="sl-user-name">{currentUser?.name || 'Utilisateur'}</div>
                      <div className="sl-user-role">{currentUser?.email}</div>
                    </div>
                    {!isSuperAdmin && (
                      <>
                        {role !== 'teacher' && (
                          <Link to={dashboardPath} className="sl-dropdown-item"
                            onClick={() => setDropdownOpen(false)}>
                            <HomeIcon style={{ width: 16, height: 16 }} /> Dashboard
                          </Link>
                        )}
                        <Link to="/profile" className="sl-dropdown-item"
                          onClick={() => setDropdownOpen(false)}>
                          <UserIcon style={{ width: 16, height: 16 }} /> Mon profil
                        </Link>
                      </>
                    )}
                    {isSuperAdmin && (
                      <Link to="/superadmin" className="sl-dropdown-item"
                        onClick={() => setDropdownOpen(false)}>
                        <HomeIcon style={{ width: 16, height: 16 }} /> Dashboard SA
                      </Link>
                    )}
                    <div className="sl-dropdown-divider" />
                    <button onClick={() => { setDropdownOpen(false); handleLogout(new Event('click')); }}
                      className="sl-dropdown-item danger">
                      <ArrowRightOnRectangleIcon style={{ width: 16, height: 16 }} /> Se déconnecter
                    </button>
                  </div>
                </div>

                {/* Mobile hamburger */}
                <button className="sl-icon-btn lg:hidden mobile-only" onClick={() => setDrawerOpen(true)}>
                  <Bars3Icon style={{ width: 20, height: 20 }} />
                </button>
              </>
            ) : (
              <Link to="/login" className="sl-login-btn truncate">
                Se connecter
              </Link>
            )}
          </div>
        </nav>

        {/* ── MOBILE DRAWER ────────────────────────────────────────── */}
        <div className={`sl-drawer-overlay ${drawerOpen ? 'open' : ''}`}
          onClick={() => setDrawerOpen(false)} />

        <aside className={`sl-drawer ${drawerOpen ? 'open' : ''}`}>
          <div className="sl-drawer-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src={logoSrc} alt="Logo" style={{ width: 30, height: 30, objectFit: 'contain', borderRadius: 6 }} />
              <span className="sl-logo-text" style={{ fontSize: '1rem' }}>{schoolName}</span>
            </div>
            <button className="sl-icon-btn" onClick={() => setDrawerOpen(false)}>
              <XMarkIcon style={{ width: 20, height: 20 }} />
            </button>
          </div>

          {currentUser && userToken ? (
            <>
              <div style={{ padding: '12px 14px 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={currentUser?.avatar ? `http://localhost:8000/storage/${currentUser.avatar}` : '/pdp.png'}
                  alt="avatar"
                  style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand)' }}
                />
                <div>
                  <div className="sl-user-name" style={{ fontSize: '0.875rem' }}>{currentUser?.name}</div>
                  <span className="sl-role-badge">{role}</span>
                </div>
              </div>
              <nav style={{ padding: '8px 10px', flex: 1 }}>
                {NAV_ITEMS[role]?.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.path} to={item.path}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) => `sl-drawer-link${isActive ? ' active' : ''}`}>
                      <Icon /> {item.label}
                    </NavLink>
                  );
                })}
                <div style={{ height: 1, background: '#F1F5F9', margin: '12px 0' }} />
                {!isSuperAdmin && (
                  <NavLink to="/profile" onClick={() => setDrawerOpen(false)} className="sl-drawer-link">
                    <UserIcon /> Mon profil
                  </NavLink>
                )}
                <button onClick={(e) => { handleLogout(e); setDrawerOpen(false); }}
                  className="sl-drawer-link"
                  style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--danger)' }}>
                  <ArrowRightOnRectangleIcon /> Se déconnecter
                </button>
              </nav>
            </>
          ) : (
            <nav style={{ padding: '8px 10px', flex: 1 }}>
              {PUBLIC_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                if (item.isHash) {
                  return (
                    <a key={item.path} href={item.path} className="sl-drawer-link" onClick={() => setDrawerOpen(false)}>
                      <Icon /> {item.label}
                    </a>
                  );
                }
                return (
                  <NavLink key={item.path} to={item.path} onClick={() => setDrawerOpen(false)} className="sl-drawer-link">
                    <Icon /> {item.label}
                  </NavLink>
                );
              })}
              <div style={{ height: 1, background: '#F1F5F9', margin: '12px 0' }} />
              <Link to="/login" onClick={() => setDrawerOpen(false)} className="sl-drawer-link" style={{ background: 'var(--brand)', color: '#fff', justifyContent: 'center' }}>
                Se connecter
              </Link>
            </nav>
          )}
        </aside>

        {/* ── PAGE CONTENT ─────────────────────────────────────────── */}
        <main className="pt-14">
          <Outlet />
        </main>

        {/* ── FOOTER ───────────────────────────────────────────────── */}
        <footer className="sl-footer">
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>

              {/* Brand col */}
              <div style={{ gridColumn: 'span 1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <img src={logoSrc} alt="Logo" style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6 }} />
                  <span className="sl-footer-brand">{schoolName}</span>
                </div>
                <p className="sl-footer-desc">
                  La plateforme de gestion scolaire conçue pour Madagascar.
                </p>
              </div>

              {[
                {
                  title: 'Produit',
                  links: [
                    { l: 'Fonctionnalités', to: '/#fonctionnalites', isExternalHash: true },
                    { l: 'Tarifs', to: '/#tarifs', isExternalHash: true },
                    { l: 'FAQ', to: '/faq', isPage: true },
                  ]
                },
                {
                  title: 'Légal',
                  links: [
                    { l: 'Confidentialité', to: '/confidentialite', isPage: true },
                    { l: 'CGU', to: '/cgu', isPage: true },
                  ]
                },
                {
                  title: 'Contact',
                  links: [
                    { l: 'Nous contacter', to: '/contact', isPage: true },
                    { l: 'Support', to: '/support', isPage: true },
                  ]
                },
              ].map(({ title, links }) => (
                <div key={title}>
                  <p className="sl-footer-heading">{title}</p>
                  {links.map(({ l, to, isPage, isExternalHash }) => (
                    isPage ? (
                      <Link key={l} to={to} className="sl-footer-link">{l}</Link>
                    ) : isExternalHash ? (
                      <a key={l} href={to} className="sl-footer-link">{l}</a>
                    ) : null
                  ))}
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <span className="sl-footer-copy">© {new Date().getFullYear()} SchoolSaaS MG. Tous droits réservés.</span>
              <span className="sl-footer-copy" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Fait avec ❤️ pour Madagascar
              </span>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}