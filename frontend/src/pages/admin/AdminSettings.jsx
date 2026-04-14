import {
  BuildingLibraryIcon, CameraIcon, CheckCircleIcon,
  KeyIcon, UserCircleIcon, Cog6ToothIcon, ArrowPathIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useStateContext } from '../../contexts/ContextProvider';
import { useEffect, useRef, useState } from 'react';
import axiosClient from '../../services/axios';

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({ icon, title, children }) {
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-5 lg:p-6">
        <h2 className="font-extrabold text-base-content flex items-center gap-2 mb-5">
          {icon} {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

// ── Input Row ────────────────────────────────────────────────────────────────
function Field({ label, children, hint }) {
  return (
    <div className="form-control">
      <label className="label py-1">
        <span className="label-text font-semibold text-sm">{label}</span>
      </label>
      {children}
      {hint && <p className="text-xs text-base-content/40 mt-1">{hint}</p>}
    </div>
  );
}

// ── Skeleton pour l'onglet École ─────────────────────────────────────────────
function SchoolSettingsSkeleton() {
  return (
    <Section icon={<BuildingLibraryIcon className="h-5 w-5 text-primary" />} title="Informations de l'établissement">
      {/* Logo skeleton */}
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-base-200">
        <div className="skeleton w-20 h-20 rounded-2xl"></div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-32"></div>
          <div className="skeleton h-8 w-28 rounded-btn"></div>
          <div className="skeleton h-3 w-40"></div>
        </div>
      </div>

      {/* Formulaire skeleton : grid 2 colonnes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="form-control">
            <div className="skeleton h-4 w-24 mb-1"></div>
            <div className="skeleton h-10 w-full rounded-lg"></div>
          </div>
        ))}
      </div>

      {/* Bouton save skeleton */}
      <div className="flex justify-end mt-6">
        <div className="skeleton h-10 w-32 rounded-btn"></div>
      </div>
    </Section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AdminSettings() {
  const { currentUser, setCurrentUser } = useStateContext();
  const [tab, setTab] = useState('school'); // school | profile | password

  // ── School settings ───────────────────────────────────────────────────────
  const [school,       setSchool]       = useState({});
  const [schoolLoad,   setSchoolLoad]   = useState(true);
  const [schoolSaving, setSchoolSaving] = useState(false);
  const logoRef = useRef();

  useEffect(() => {
    axiosClient.get('/settings')
      .then(({ data }) => setSchool(data))
      .catch(() => toast.error('Erreur chargement paramètres'))
      .finally(() => setSchoolLoad(false));
  }, []);

  const handleSchoolSave = async () => {
    setSchoolSaving(true);
    try {
      const fd = new FormData();
      Object.entries(school).forEach(([k, v]) => { if (k !== 'school_logo') fd.append(k, v ?? ''); });
      if (logoRef.current?.files?.[0]) fd.append('school_logo', logoRef.current.files[0]);
      const { data } = await axiosClient.post('/settings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSchool(data);
      toast.success('Paramètres sauvegardés');
    } catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setSchoolSaving(false); }
  };

  // ── Profile ───────────────────────────────────────────────────────────────
  const [profile,       setProfile]       = useState({ name: currentUser?.name ?? '', email: currentUser?.email ?? '', phone: currentUser?.phone ?? '', address: currentUser?.address ?? '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const avatarRef = useRef();

  const handleProfileSave = async () => {
    setProfileSaving(true);
    try {
      const fd = new FormData();
      Object.entries(profile).forEach(([k, v]) => fd.append(k, v ?? ''));
      if (avatarRef.current?.files?.[0]) fd.append('avatar', avatarRef.current.files[0]);
      const { data } = await axiosClient.post('/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCurrentUser(data);
      toast.success('Profil mis à jour');
    } catch (e) {
      toast.error(e.response?.data?.message ?? 'Erreur');
    } finally { setProfileSaving(false); }
  };

  // ── Password ──────────────────────────────────────────────────────────────
  const [pwd,       setPwd]       = useState({ current_password:'', password:'', password_confirmation:'' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const handlePwdSave = async () => {
    if (pwd.password !== pwd.password_confirmation)
      return toast.error('Les mots de passe ne correspondent pas');
    setPwdSaving(true);
    try {
      await axiosClient.post('/profile/password', pwd);
      setPwd({ current_password:'', password:'', password_confirmation:'' });
      toast.success('Mot de passe modifié');
    } catch (e) {
      toast.error(e.response?.data?.message ?? 'Erreur');
    } finally { setPwdSaving(false); }
  };

  return (
    <div className="p-4 lg:p-6 space-y-4">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-extrabold text-base-content">Paramètres</h1>
        <p className="text-sm text-base-content/50">Configuration de l'école et du compte</p>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <div className="tabs tabs-boxed bg-base-200 w-fit">
        {[
          { key:'school',   label:"École",   icon:<BuildingLibraryIcon className="h-4 w-4" /> },
          { key:'profile',  label:'Profil',  icon:<UserCircleIcon      className="h-4 w-4" /> },
          { key:'password', label:'Sécurité',icon:<KeyIcon             className="h-4 w-4" /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`tab gap-1.5 ${tab === t.key ? 'tab-active' : ''}`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ── Tab École ────────────────────────────────────────────────────── */}
      {tab === 'school' && (
        schoolLoad ? <SchoolSettingsSkeleton /> : (
          <Section icon={<BuildingLibraryIcon className="h-5 w-5 text-primary" />} title="Informations de l'établissement">

            {/* Logo */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-base-200">
              <div className="w-20 h-20 rounded-2xl bg-base-200 flex items-center justify-center overflow-hidden border border-base-300">
                {school.school_logo
                  ? <img src={
                    school.school_logo?.startsWith('http')
                      ? school.school_logo
                      : `${import.meta.env.VITE_API_BASE_URL}${school.school_logo}`
                  } />
                  : <BuildingLibraryIcon className="h-8 w-8 text-base-content/20" />
                }
                {/* {console.log(school.school_logo)} */}
              </div>
              <div>
                <p className="font-semibold text-sm mb-1">Logo de l'école</p>
                <label className="btn btn-sm btn-outline gap-1 cursor-pointer">
                  <CameraIcon className="h-3.5 w-3.5" /> Changer
                  <input type="file" accept="image/*" ref={logoRef} className="hidden" />
                </label>
                <p className="text-xs text-base-content/40 mt-1">PNG, JPG · max 2MB</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Nom de l'école *">
                <input type="text" className="input input-bordered"
                  value={school.school_name ?? ''} onChange={e => setSchool(s => ({ ...s, school_name: e.target.value }))} />
              </Field>
              <Field label="Devise / Motto">
                <input type="text" className="input input-bordered" placeholder="Ex: Excellence, Intégrité"
                  value={school.school_motto ?? ''} onChange={e => setSchool(s => ({ ...s, school_motto: e.target.value }))} />
              </Field>
              <Field label="Adresse">
                <input type="text" className="input input-bordered"
                  value={school.school_address ?? ''} onChange={e => setSchool(s => ({ ...s, school_address: e.target.value }))} />
              </Field>
              <Field label="Téléphone">
                <input type="text" className="input input-bordered"
                  value={school.school_phone ?? ''} onChange={e => setSchool(s => ({ ...s, school_phone: e.target.value }))} />
              </Field>
              <Field label="Email">
                <input type="email" className="input input-bordered"
                  value={school.school_email ?? ''} onChange={e => setSchool(s => ({ ...s, school_email: e.target.value }))} />
              </Field>
              <Field label="Devise monétaire" hint="Utilisée sur les reçus et factures">
                <input type="text" className="input input-bordered" placeholder="Ar"
                  value={school.currency ?? ''} onChange={e => setSchool(s => ({ ...s, currency: e.target.value }))} />
              </Field>
            </div>

            <div className="flex justify-end mt-6">
              <button onClick={handleSchoolSave} disabled={schoolSaving} className="btn btn-primary gap-2">
                {schoolSaving ? <span className="loading loading-spinner loading-xs" /> : <CheckCircleIcon className="h-4 w-4" />}
                Sauvegarder
              </button>
            </div>
          </Section>
        )
      )}

      {/* ── Tab Profil ───────────────────────────────────────────────────── */}
      {tab === 'profile' && (
        <Section icon={<UserCircleIcon className="h-5 w-5 text-secondary" />} title="Mon profil">

          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-base-200">
            <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center text-2xl font-extrabold text-primary overflow-hidden">
              {currentUser?.avatar
                ? <img src={`http://localhost:8000/storage/${currentUser.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                : currentUser?.name?.charAt(0)?.toUpperCase()
              }
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">{currentUser?.name}</p>
              <label className="btn btn-sm btn-outline gap-1 cursor-pointer">
                <CameraIcon className="h-3.5 w-3.5" /> Changer la photo
                <input type="file" accept="image/*" ref={avatarRef} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nom complet">
              <input type="text" className="input input-bordered"
                value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
            </Field>
            <Field label="Email">
              <input type="email" className="input input-bordered"
                value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
            </Field>
            <Field label="Téléphone">
              <input type="text" className="input input-bordered"
                value={profile.phone ?? ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
            </Field>
            <Field label="Adresse">
              <input type="text" className="input input-bordered"
                value={profile.address ?? ''} onChange={e => setProfile(p => ({ ...p, address: e.target.value }))} />
            </Field>
          </div>

          <div className="flex justify-end mt-6">
            <button onClick={handleProfileSave} disabled={profileSaving} className="btn btn-primary gap-2">
              {profileSaving ? <span className="loading loading-spinner loading-xs" /> : <CheckCircleIcon className="h-4 w-4" />}
              Mettre à jour
            </button>
          </div>
        </Section>
      )}

      {/* ── Tab Sécurité ─────────────────────────────────────────────────── */}
      {tab === 'password' && (
        <Section icon={<KeyIcon className="h-5 w-5 text-warning" />} title="Changer le mot de passe">
          <div className="space-y-4 max-w-sm">
            <Field label="Mot de passe actuel">
              <input type="password" className="input input-bordered"
                value={pwd.current_password} onChange={e => setPwd(p => ({ ...p, current_password: e.target.value }))} />
            </Field>
            <Field label="Nouveau mot de passe">
              <input type="password" className="input input-bordered"
                value={pwd.password} onChange={e => setPwd(p => ({ ...p, password: e.target.value }))} />
            </Field>
            <Field label="Confirmer le mot de passe">
              <input type="password" className="input input-bordered"
                value={pwd.password_confirmation} onChange={e => setPwd(p => ({ ...p, password_confirmation: e.target.value }))} />
            </Field>
            <div className="p-3 bg-info/10 rounded-xl text-xs text-base-content/60">
              Le mot de passe doit contenir au moins 8 caractères.
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button onClick={handlePwdSave} disabled={pwdSaving} className="btn btn-warning gap-2">
              {pwdSaving ? <span className="loading loading-spinner loading-xs" /> : <KeyIcon className="h-4 w-4" />}
              Changer le mot de passe
            </button>
          </div>
        </Section>
      )}

    </div>
  );
}