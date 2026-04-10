import React, { useState, useEffect, useRef } from 'react';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';
import { useStateContext } from '../contexts/ContextProvider';
import {
  UserIcon, EnvelopeIcon, PhoneIcon, MapPinIcon, CameraIcon,
  CheckIcon, XMarkIcon, AcademicCapIcon, BookOpenIcon, UserGroupIcon,
  IdentificationIcon, CalendarDaysIcon, ShieldCheckIcon,
  ExclamationCircleIcon, KeyIcon, EyeIcon, EyeSlashIcon,
  TagIcon,
} from '@heroicons/react/24/outline';

// ─── Role config ───────────────────────────────────────────────────────────────
const ROLE_CONFIG = {
  admin: {
    label:'Administrateur', badge:'badge-error',     color:'text-error',
    bg:'bg-error/10',       border:'border-error/20',
    bannerFrom:'from-error/30', bannerTo:'to-error/5', icon:ShieldCheckIcon,
  },
  teacher: {
    label:'Enseignant',     badge:'badge-secondary', color:'text-secondary',
    bg:'bg-secondary/10',   border:'border-secondary/20',
    bannerFrom:'from-secondary/30', bannerTo:'to-secondary/5', icon:BookOpenIcon,
  },
  student: {
    label:'Élève',          badge:'badge-primary',   color:'text-primary',
    bg:'bg-primary/10',     border:'border-primary/20',
    bannerFrom:'from-primary/30', bannerTo:'to-primary/5', icon:AcademicCapIcon,
  },
  parent: {
    label:'Parent',         badge:'badge-success',   color:'text-success',
    bg:'bg-success/10',     border:'border-success/20',
    bannerFrom:'from-success/30', bannerTo:'to-success/5', icon:UserGroupIcon,
  },
};

// ─── InfoRow ───────────────────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value, mono = false }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-base-200/70 last:border-0">
      <div className="p-1.5 bg-base-200 rounded-lg shrink-0 mt-0.5">
        <Icon className="h-3.5 w-3.5 text-base-content/50" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-base-content/40 font-medium mb-0.5">{label}</p>
        <p className={`text-sm font-semibold truncate ${mono ? 'font-mono' : ''}`}>{value}</p>
      </div>
    </div>
  );
}

// ─── PwdField ─────────────────────────────────────────────────────────────────
function PwdField({ name, label, showKey, placeholder, form, errors, show, setShow, handleChange }) {
  return (
    <div className="form-control">
      <label className="label py-1">
        <span className="label-text font-semibold text-sm">{label}</span>
      </label>
      <div className="relative">
        <KeyIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" />
        <input
          type={show[showKey] ? 'text' : 'password'}
          name={name} value={form[name]} onChange={handleChange}
          placeholder={placeholder}
          className={`input input-bordered w-full pl-9 pr-10 focus:input-primary ${errors[name] ? 'input-error' : ''}`}
        />
        <button type="button"
          onClick={() => setShow(prev => ({ ...prev, [showKey]: !prev[showKey] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 hover:opacity-100 transition">
          {show[showKey] ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
        </button>
      </div>
      {errors[name] && (
        <label className="label py-0.5">
          <span className="label-text-alt text-error flex items-center gap-1">
            <ExclamationCircleIcon className="h-3 w-3" />{errors[name][0]}
          </span>
        </label>
      )}
    </div>
  );
}

// ─── PasswordSection ──────────────────────────────────────────────────────────
function PasswordSection() {
  const [form, setForm]   = useState({ current_password:'', password:'', password_confirmation:'' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [show, setShow]   = useState({ current:false, next:false, confirm:false });

  const strength = (pwd) => {
    if (!pwd) return 0;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };
  const strengthLabel = ['','Faible','Moyen','Bon','Fort'];
  const strengthColor = ['','progress-error','progress-warning','progress-info','progress-success'];
  const pwdStrength = strength(form.password);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: ['Les mots de passe ne correspondent pas'] });
      return;
    }
    setLoading(true);
    try {
      await axiosClient.post('/profile/password', form);
      toast.success('Mot de passe modifié avec succès !');
      setForm({ current_password:'', password:'', password_confirmation:'' });
      setErrors({});
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error(err.response?.data?.error || 'Erreur lors du changement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PwdField name="current_password" label="Mot de passe actuel"   showKey="current" placeholder="••••••••"       form={form} errors={errors} show={show} setShow={setShow} handleChange={handleChange} />
        <PwdField name="password"         label="Nouveau mot de passe"  showKey="next"    placeholder="Min. 8 caractères" form={form} errors={errors} show={show} setShow={setShow} handleChange={handleChange} />
        <PwdField name="password_confirmation" label="Confirmer"        showKey="confirm" placeholder="Répétez"         form={form} errors={errors} show={show} setShow={setShow} handleChange={handleChange} />
      </div>
      {form.password && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-base-content/40">Force du mot de passe</span>
            <span className={pwdStrength <= 1 ? 'text-error' : pwdStrength === 2 ? 'text-warning' : pwdStrength === 3 ? 'text-info' : 'text-success'}>
              {strengthLabel[pwdStrength]}
            </span>
          </div>
          <progress className={`progress w-full h-1.5 ${strengthColor[pwdStrength]}`} value={pwdStrength} max={4} />
        </div>
      )}
      <button type="submit" className={`btn btn-warning btn-sm gap-2 ${loading ? 'loading' : ''}`}
        disabled={loading || !form.current_password || !form.password}>
        {!loading && <KeyIcon className="h-4 w-4" />}
        {loading ? 'Modification...' : 'Changer le mot de passe'}
      </button>
    </form>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Profile() {
  const { currentUser, setCurrentUser } = useStateContext();

  const [formData, setFormData]         = useState({
    name:'', email:'', phone:'', address:'', gender:'', subject:'', avatar:null,
  });
  const [loading, setLoading]           = useState(false);
  const [errors, setErrors]             = useState({});
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [isDragging, setIsDragging]     = useState(false);
  const fileInputRef = useRef();

  const role     = currentUser?.role || 'student';
  const roleConf = ROLE_CONFIG[role] || ROLE_CONFIG.student;
  const RoleIcon = roleConf.icon;

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name:    currentUser.name    || '',
        email:   currentUser.email   || '',
        phone:   currentUser.phone   || '',
        address: currentUser.address || '',
        gender:  currentUser.gender  || '',
        // ✅ subject avy amin'ny users.subject
        subject: currentUser.subject || '',
        avatar:  null,
      });
    }
  }, [currentUser]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: null }));
  };

  const handleFile = (file) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast.error('Fichier trop volumineux (max 8MB)'); return; }
    setFormData(prev => ({ ...prev, avatar: file }));
    setPreviewAvatar(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const data = new FormData();
    data.append('name',    formData.name);
    data.append('email',   formData.email);
    data.append('phone',   formData.phone);
    data.append('address', formData.address);
    data.append('gender',  formData.gender);
    // ✅ Ampiditra subject
    data.append('subject', formData.subject);
    if (formData.avatar) data.append('avatar', formData.avatar);
    try {
      const response = await axiosClient.post('/profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCurrentUser(response.data.user);
      setPreviewAvatar(null);
      setFormData(prev => ({ ...prev, avatar: null }));
      toast.success('Profil mis à jour avec succès !');
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
        toast.error('Veuillez corriger les erreurs');
      } else {
        toast.error('Une erreur est survenue');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '', email: currentUser.email || '',
        phone: currentUser.phone || '', address: currentUser.address || '',
        gender: currentUser.gender || '', subject: currentUser.subject || '',
        avatar: null,
      });
      setPreviewAvatar(null);
      setErrors({});
    }
  };

  const avatarSrc = previewAvatar || (currentUser?.avatar ? `http://localhost:8000/storage/${currentUser.avatar}` : null);
  const initials  = currentUser?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';

  return (
    <div className="px-10 py-8 min-h-screen bg-base-200/40">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Mon Profil</h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            Gérez vos informations personnelles et la sécurité de votre compte
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* ── SIDEBAR ─────────────────────────────── */}
          <div className="lg:col-span-1 space-y-4">

            {/* Card Avatar */}
            <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
              <div className={`h-24 bg-gradient-to-br ${roleConf.bannerFrom} ${roleConf.bannerTo} relative overflow-hidden`}>
                <div className={`absolute -right-6 -top-6 w-28 h-28 rounded-full ${roleConf.bg} border ${roleConf.border}`} />
                <div className={`absolute -left-4 bottom-0 w-16 h-16 rounded-full ${roleConf.bg} opacity-60`} />
                <RoleIcon className={`absolute right-4 top-4 h-5 w-5 ${roleConf.color} opacity-40`} />
              </div>
              <div className="px-5 pb-5 pt-0">
                <div className="relative -mt-10 mb-3 w-fit">
                  <div className="w-20 h-20 rounded-2xl ring-4 ring-base-100 shadow-lg overflow-hidden cursor-pointer group"
                    onClick={() => fileInputRef.current.click()}>
                    {avatarSrc
                      ? <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                      : <div className={`w-full h-full ${roleConf.bg} flex items-center justify-center`}>
                          <span className={`text-2xl font-extrabold ${roleConf.color}`}>{initials}</span>
                        </div>
                    }
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                      <CameraIcon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full ring-2 ring-base-100" />
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={e => handleFile(e.target.files[0])} />

                <h2 className="font-bold text-lg leading-tight">{currentUser?.name || '—'}</h2>
                <p className="text-xs text-base-content/50 mt-0.5 mb-2 truncate">{currentUser?.email}</p>

                {/* ✅ Mampiseho subject sous le nom raha teacher */}
                {role === 'teacher' && currentUser?.subject && (
                  <p className="text-xs text-secondary font-semibold flex items-center gap-1 mb-3">
                    <BookOpenIcon className="h-3.5 w-3.5" />
                    {currentUser.subject}
                  </p>
                )}

                <div className={`badge ${roleConf.badge} badge-outline gap-1.5 py-2.5 px-3`}>
                  <RoleIcon className="h-3.5 w-3.5" />
                  {roleConf.label}
                </div>

                <button type="button" onClick={() => fileInputRef.current.click()}
                  className="btn btn-ghost btn-xs w-full mt-4 gap-1.5 border border-base-200">
                  <CameraIcon className="h-3.5 w-3.5" />
                  {previewAvatar ? <span className="text-success">✓ Nouvelle photo prête</span> : 'Changer la photo'}
                </button>
              </div>
            </div>

            {/* Card infos selon rôle */}
            {role === 'student' && (
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4 gap-0">
                  <div className="flex items-center gap-2 mb-3">
                    <AcademicCapIcon className={`h-4 w-4 ${roleConf.color}`} />
                    <p className="text-xs font-bold text-base-content/40 uppercase tracking-wider">Infos scolaires</p>
                  </div>
                  <InfoRow icon={IdentificationIcon} label="Matricule"         value={currentUser?.matricule} mono />
                  <InfoRow icon={AcademicCapIcon}    label="Classe"            value={currentUser?.classe?.name} />
                  <InfoRow icon={CalendarDaysIcon}   label="Date de naissance" value={currentUser?.birth_date?.substring(0, 10)} />
                  <InfoRow icon={UserGroupIcon}      label="Parent / Tuteur"   value={currentUser?.parent?.name} />
                </div>
              </div>
            )}

            {role === 'teacher' && (
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4 gap-0">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpenIcon className={`h-4 w-4 ${roleConf.color}`} />
                    <p className="text-xs font-bold text-base-content/40 uppercase tracking-wider">Informations pro.</p>
                  </div>

                  {/* ✅ Matière principale (users.subject) */}
                  {currentUser?.subject && (
                    <div className="py-3 border-b border-base-200/70">
                      <p className="text-xs text-base-content/40 font-medium mb-1.5">Matière principale</p>
                      <span className="badge badge-secondary badge-sm gap-1">
                        <BookOpenIcon className="h-3 w-3" />
                        {currentUser.subject}
                      </span>
                    </div>
                  )}

                  {/* ✅ Matières enseignées réelles (schedules.subject distinct) */}
                  {currentUser?.taught_subjects?.length > 0 && (
                    <div className="py-3 border-b border-base-200/70">
                      <p className="text-xs text-base-content/40 font-medium mb-1.5">Matières enseignées</p>
                      <div className="flex flex-wrap gap-1">
                        {currentUser.taught_subjects.map((s, i) => (
                          <span key={i} className="badge badge-outline badge-secondary badge-sm">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Classes responsables */}
                  <div className="py-3">
                    <p className="text-xs text-base-content/40 font-medium mb-1.5">Classes responsables</p>
                    {currentUser?.classes?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {currentUser.classes.map(c => (
                          <span key={c.id} className="badge badge-outline badge-sm">{c.name}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-base-content/30 italic">Aucune classe assignée</p>
                    )}
                  </div>

                  {!currentUser?.subject && !currentUser?.classes?.length && (
                    <div className="flex flex-col items-center py-4 text-base-content/25">
                      <BookOpenIcon className="h-8 w-8 mb-1" />
                      <p className="text-xs">Aucune information pro.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {role === 'parent' && (
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4 gap-0">
                  <div className="flex items-center gap-2 mb-3">
                    <UserGroupIcon className={`h-4 w-4 ${roleConf.color}`} />
                    <p className="text-xs font-bold text-base-content/40 uppercase tracking-wider">Mes enfants</p>
                  </div>
                  {currentUser?.children?.length > 0 ? (
                    <div className="space-y-2">
                      {currentUser.children.map(child => (
                        <div key={child.id} className="flex items-center gap-2.5 p-2.5 bg-base-200/60 rounded-xl hover:bg-base-200 transition-colors">
                          <div className="w-8 h-8 rounded-xl bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                            {child.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-none truncate">{child.name}</p>
                            <p className="text-xs text-base-content/40 mt-0.5">
                              {child.classe?.name || 'Sans classe'} · <span className="font-mono">{child.matricule || '—'}</span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-4 text-base-content/25">
                      <UserGroupIcon className="h-8 w-8 mb-1" />
                      <p className="text-xs">Aucun enfant associé</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {role === 'admin' && (
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheckIcon className={`h-4 w-4 ${roleConf.color}`} />
                    <p className="text-xs font-bold text-base-content/40 uppercase tracking-wider">Accès système</p>
                  </div>
                  <div className={`flex items-center gap-3 p-3 ${roleConf.bg} border ${roleConf.border} rounded-xl`}>
                    <ShieldCheckIcon className={`h-6 w-6 ${roleConf.color} shrink-0`} />
                    <div>
                      <p className={`text-sm font-bold ${roleConf.color}`}>Accès complet</p>
                      <p className="text-xs text-base-content/50">Gestion de l'établissement</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── FORMULAIRE DROITE ──────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card bg-base-100 shadow-sm border border-base-200">
              <div className="card-body p-5 gap-5">
                <div className="flex items-center gap-3 pb-4 border-b border-base-200">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <UserIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base">Informations personnelles</h2>
                    <p className="text-xs text-base-content/40">Modifiez vos informations de base</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Nom + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="form-control">
                      <label className="label py-1">
                        <span className="label-text font-semibold text-sm">Nom complet <span className="text-error">*</span></span>
                      </label>
                      <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.name ? 'input-error' : ''}`}>
                        <UserIcon className="h-4 w-4 opacity-40 shrink-0" />
                        <input type="text" name="name" className="grow" placeholder="Jean Dupont"
                          value={formData.name} onChange={handleChange} required />
                      </label>
                      {errors.name && <label className="label py-0.5"><span className="label-text-alt text-error flex items-center gap-1"><ExclamationCircleIcon className="h-3 w-3" />{errors.name[0]}</span></label>}
                    </div>

                    <div className="form-control">
                      <label className="label py-1">
                        <span className="label-text font-semibold text-sm">Adresse email <span className="text-error">*</span></span>
                      </label>
                      <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.email ? 'input-error' : ''}`}>
                        <EnvelopeIcon className="h-4 w-4 opacity-40 shrink-0" />
                        <input type="email" name="email" className="grow" placeholder="jean@exemple.com"
                          value={formData.email} onChange={handleChange} required />
                      </label>
                      {errors.email && <label className="label py-0.5"><span className="label-text-alt text-error flex items-center gap-1"><ExclamationCircleIcon className="h-3 w-3" />{errors.email[0]}</span></label>}
                    </div>
                  </div>

                  {/* Téléphone */}
                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold text-sm">Téléphone</span>
                      <span className="label-text-alt text-base-content/40">Optionnel</span>
                    </label>
                    <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
                      <PhoneIcon className="h-4 w-4 opacity-40 shrink-0" />
                      <input type="text" name="phone" className="grow" placeholder="034 00 000 00"
                        value={formData.phone} onChange={handleChange} />
                    </label>
                  </div>

                  {/* ✅ Subject — miseho ho an'ny teacher ihany */}
                  {role === 'teacher' && (
                    <div className="form-control">
                      <label className="label py-1">
                        <span className="label-text font-semibold text-sm">Matière principale</span>
                        <span className="label-text-alt text-base-content/40">Votre spécialité</span>
                      </label>
                      <label className={`input input-bordered flex items-center gap-2 focus-within:input-secondary ${errors.subject ? 'input-error' : ''}`}>
                        <BookOpenIcon className="h-4 w-4 opacity-40 shrink-0" />
                        <input type="text" name="subject" className="grow"
                          placeholder="Mathématiques, Français, SVT..."
                          value={formData.subject} onChange={handleChange} />
                      </label>
                      {errors.subject && (
                        <label className="label py-0.5">
                          <span className="label-text-alt text-error flex items-center gap-1">
                            <ExclamationCircleIcon className="h-3 w-3" />{errors.subject[0]}
                          </span>
                        </label>
                      )}
                    </div>
                  )}

                  {/* Genre */}
                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold text-sm">Genre</span>
                      <span className="label-text-alt text-base-content/40">Optionnel</span>
                    </label>
                    <div className="flex gap-3">
                      {[
                        { value:'M', label:'♂ Garçon / Homme', color:'border-info/50 bg-info/10 text-info' },
                        { value:'F', label:'♀ Fille / Femme',  color:'border-pink-400/50 bg-pink-400/10 text-pink-400' },
                      ].map(opt => (
                        <label key={opt.value}
                          className={`flex-1 flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                            formData.gender === opt.value ? opt.color : 'border-base-200 hover:border-base-300'
                          }`}>
                          <input type="radio" name="gender" value={opt.value}
                            checked={formData.gender === opt.value} onChange={handleChange} className="hidden" />
                          <span className="text-sm font-semibold">{opt.label}</span>
                          {formData.gender === opt.value && <CheckIcon className="h-4 w-4 ml-auto shrink-0" />}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Adresse */}
                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold text-sm">Adresse</span>
                      <span className="label-text-alt text-base-content/40">Optionnel</span>
                    </label>
                    <div className="relative">
                      <MapPinIcon className="h-4 w-4 opacity-40 absolute left-3 top-3 pointer-events-none" />
                      <textarea name="address" rows={2}
                        className="textarea textarea-bordered focus:textarea-primary w-full pl-9 resize-none"
                        placeholder="Lot XYZ, Antananarivo"
                        value={formData.address} onChange={handleChange} />
                    </div>
                  </div>

                  {/* Zone upload photo */}
                  <div className="divider text-xs text-base-content/30 my-0">Photo de profil</div>
                  <div
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 ${
                      isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-base-300 hover:border-primary hover:bg-base-200/40'
                    }`}
                    onClick={() => fileInputRef.current.click()}
                    onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={e => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]); }}
                  >
                    {previewAvatar ? (
                      <div className="flex items-center justify-center gap-4">
                        <img src={previewAvatar} alt="preview" className="w-14 h-14 rounded-xl object-cover shadow" />
                        <div className="text-left">
                          <p className="text-sm font-bold text-success flex items-center gap-1">
                            <CheckIcon className="h-4 w-4" /> Photo sélectionnée
                          </p>
                          <p className="text-xs text-base-content/40 mt-0.5">{formData.avatar?.name}</p>
                          <button type="button"
                            onClick={e => { e.stopPropagation(); setPreviewAvatar(null); setFormData(p => ({ ...p, avatar:null })); }}
                            className="text-xs text-error mt-1 hover:underline">
                            Retirer
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <CameraIcon className="h-8 w-8 mx-auto text-base-content/20 mb-2" />
                        <p className="text-sm text-base-content/50">
                          Cliquez ou <span className="text-primary font-semibold">glissez-déposez</span> une photo
                        </p>
                        <p className="text-xs text-base-content/30 mt-1">PNG, JPG, GIF · max 8MB</p>
                      </>
                    )}
                  </div>

                  {/* Boutons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button type="submit" className={`btn btn-primary flex-1 gap-2 ${loading ? 'loading' : ''}`} disabled={loading}>
                      {!loading && <CheckIcon className="h-4 w-4" />}
                      {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                    </button>
                    <button type="button" className="btn btn-ghost gap-2 border border-base-200"
                      onClick={handleCancel} disabled={loading}>
                      <XMarkIcon className="h-4 w-4" /> Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Security */}
            <div className="card bg-base-100 shadow border border-base-200">
              <div className="card-body">
                <h2 className="font-bold mb-4">Sécurité du compte</h2>
                <PasswordSection />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}