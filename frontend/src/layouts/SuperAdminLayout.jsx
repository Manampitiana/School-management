// ── src/layouts/SuperAdminLayout.jsx — Sidebar fixed ─────────────────────────

import { useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';
import {
  HomeIcon, BuildingLibraryIcon, CurrencyDollarIcon,
  ArrowRightOnRectangleIcon, ShieldCheckIcon,
  BanknotesIcon, SparklesIcon, Bars3Icon, XMarkIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';

export default function SuperAdminLayout() {
  const { currentUser, userToken, logout } = useStateContext();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!userToken) return <Navigate to="/login" replace />;
  if (currentUser?.role !== 'superadmin') return <Navigate to="/" replace />;

  // const logout = () => { setCurrentUser(null); setUserToken(null); };
    const handleLogout = async (e) => {
      e?.preventDefault?.();
      try { await axiosClient.post("/logout"); }
      catch { toast.error("Échec de la déconnexion"); }
      finally { logout(); navigate("/"); }
    };
  const nav = [
    { to: '/superadmin',                  label: 'Dashboard',        icon: <HomeIcon className="h-5 w-5" />            },
    { to: '/superadmin/schools',          label: 'Écoles',           icon: <BuildingLibraryIcon className="h-5 w-5" /> },
    { to: '/superadmin/upgrade-requests', label: 'Demandes upgrade', icon: <BanknotesIcon className="h-5 w-5" />       },
    { to: '/superadmin/plans',            label: 'Plans & Tarifs',   icon: <SparklesIcon className="h-5 w-5" />        },
    { to: '/superadmin/revenue',          label: 'Revenus',          icon: <CurrencyDollarIcon className="h-5 w-5" />  },
  ];

  const NavLinks = ({ onClose }) => (
    <>
      {nav.map(item => {
        const active = location.pathname === item.to ||
          (item.to !== '/superadmin' && location.pathname.startsWith(item.to));
        return (
          <Link key={item.to} to={item.to} onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all
              ${active
                ? 'bg-error/10 text-error'
                : 'text-base-content/60 hover:bg-base-200 hover:text-base-content'
              }`}>
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </>
  );

  return (
    // ← h-screen + overflow-hidden → empêche le scroll global
    <div className="h-screen flex bg-base-200 overflow-hidden">

      {/* ── Sidebar desktop — sticky fixed height ────────────────────────── */}
      <aside className="hidden lg:flex w-64 bg-base-100 border-r border-base-200
        flex-col shrink-0 sticky top-0 h-screen overflow-y-auto">

        {/* Logo */}
        <div className="p-5 border-b border-base-200 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-error flex items-center justify-center">
              <ShieldCheckIcon className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-sm">Super Admin</p>
              <p className="text-xs text-base-content/40">SchoolSaaS MG</p>
            </div>
          </div>
        </div>

        {/* Nav — flex-1 mba hanarona ny space */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <NavLinks onClose={() => {}} />
        </nav>

        {/* User + logout — always visible ambany */}
        <div className="p-3 border-t border-base-200 shrink-0">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-semibold text-base-content/70 truncate">{currentUser?.name}</p>
            <p className="text-xs text-base-content/40 truncate">{currentUser?.email}</p>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 w-full text-sm text-error hover:bg-error/10 rounded-xl transition-all">
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Mobile drawer ────────────────────────────────────────────────── */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-base-100 flex flex-col z-50 shadow-2xl">
            <div className="p-4 border-b border-base-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-error flex items-center justify-center">
                  <ShieldCheckIcon className="h-4 w-4 text-white" />
                </div>
                <p className="font-extrabold text-sm">Super Admin</p>
              </div>
              <button onClick={() => setOpen(false)} className="btn btn-ghost btn-sm btn-circle">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              <NavLinks onClose={() => setOpen(false)} />
            </nav>
            <div className="p-3 border-t border-base-200 shrink-0">
              <div className="px-3 py-2 mb-1">
                <p className="text-xs font-semibold truncate">{currentUser?.name}</p>
                <p className="text-xs text-base-content/40 truncate">{currentUser?.email}</p>
              </div>
              <button onClick={logout}
                className="flex items-center gap-2 px-3 py-2 w-full text-sm text-error hover:bg-error/10 rounded-xl">
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">

        {/* Mobile topbar */}
        <header className="lg:hidden bg-base-100 border-b border-base-200 px-4 py-3
          flex items-center gap-3 shrink-0 sticky top-0 z-30">
          <button onClick={() => setOpen(true)} className="btn btn-ghost btn-sm btn-circle">
            <Bars3Icon className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 flex-1">
            <div className="w-6 h-6 rounded bg-error flex items-center justify-center">
              <ShieldCheckIcon className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-extrabold text-sm">Super Admin</span>
          </div>
          <span className="text-xs text-base-content/50 truncate max-w-24">
            {nav.find(n =>
              location.pathname === n.to ||
              (n.to !== '/superadmin' && location.pathname.startsWith(n.to))
            )?.label ?? ''}
          </span>
        </header>

        {/* ← flex-1 + overflow-y-auto → seul le content scroll */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}