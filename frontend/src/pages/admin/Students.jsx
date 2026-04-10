import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  AcademicCapIcon,
  UserGroupIcon,
  ChevronUpDownIcon,
  FunnelIcon,
  XMarkIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationCircleIcon,
  ClipboardDocumentIcon,
  CheckCircleIcon,
  CheckIcon,
  IdentificationIcon,
} from '@heroicons/react/24/outline';

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
  return (
    <div
      className={`animate-pulse bg-base-200 rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Students Skeleton ─────────────────────────────────────────────────────────
function StudentsSkeleton() {
  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Sk className="h-8 w-40" />
          <Sk className="h-4 w-32" />
        </div>
        <Sk className="h-11 w-44 rounded-lg" />
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="card bg-base-100 border border-base-200 shadow">
            <div className="card-body p-4">
              <div className="flex items-center gap-3">
                <Sk className="w-9 h-9 rounded-lg shrink-0" style={{ animationDelay: `${i * 60}ms` }} />
                <div className="space-y-1.5 flex-1">
                  <Sk className="h-7 w-10" style={{ animationDelay: `${i * 60 + 30}ms` }} />
                  <Sk className="h-3 w-16" style={{ animationDelay: `${i * 60 + 60}ms` }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + filter bar */}
      <div className="card bg-base-100 border border-base-200 shadow">
        <div className="card-body p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Sk className="h-12 flex-1 rounded-lg" />
            <Sk className="h-12 w-44 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-100 border border-base-200 shadow overflow-hidden">
        {/* Table header */}
        <div className="px-4 py-3 bg-base-200/60 flex gap-4">
          <Sk className="h-4 w-24" />
          <Sk className="h-4 w-20 hidden sm:block" />
          <Sk className="h-4 w-16" />
          <Sk className="h-4 w-20 hidden md:block" />
          <Sk className="h-4 w-16 hidden md:block" />
          <Sk className="h-4 w-16 ml-auto" />
        </div>

        {/* Table rows */}
        <div className="divide-y divide-base-200">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-4 py-3"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* Avatar + nom */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Sk
                  className="w-10 h-10 rounded-xl shrink-0"
                  style={{ animationDelay: `${i * 50}ms` }}
                />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <Sk className="h-4 w-36" style={{ animationDelay: `${i * 50 + 20}ms` }} />
                  <Sk className="h-3 w-28" style={{ animationDelay: `${i * 50 + 40}ms` }} />
                </div>
              </div>

              {/* Matricule */}
              <Sk
                className="h-6 w-20 rounded-full hidden sm:block"
                style={{ animationDelay: `${i * 50 + 30}ms` }}
              />

              {/* Classe badge */}
              <Sk
                className="h-6 w-16 rounded-full"
                style={{ animationDelay: `${i * 50 + 50}ms` }}
              />

              {/* Téléphone */}
              <Sk
                className="h-4 w-24 hidden md:block"
                style={{ animationDelay: `${i * 50 + 60}ms` }}
              />

              {/* Parent */}
              <Sk
                className="h-4 w-20 hidden md:block"
                style={{ animationDelay: `${i * 50 + 70}ms` }}
              />

              {/* Actions */}
              <div className="flex gap-1 ml-auto shrink-0">
                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 80}ms` }} />
                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 90}ms` }} />
                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 100}ms` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
          <Sk className="h-4 w-36" />
          <div className="flex gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <Sk key={i} className="h-8 w-8 rounded-lg" style={{ animationDelay: `${i * 40}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Credentials ────────────────────────────────────────────────────────
function CredentialsModal({ student, password, onClose }) {
  const [copiedField, setCopiedField] = useState(null);

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error('Impossible de copier');
    }
  };

  const copyAll = async () => {
    const text = `Nom: ${student.name}\nMatricule: ${student.matricule}\nEmail: ${student.email}\nMot de passe: ${password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField('all');
      setTimeout(() => setCopiedField(null), 2000);
      toast.success('Informations copiées !');
    } catch {
      toast.error('Impossible de copier');
    }
  };

  const CopyBtn = ({ field, value }) => (
    <button
      onClick={() => copyToClipboard(value, field)}
      className="btn btn-ghost btn-sm btn-circle tooltip shrink-0"
      data-tip={copiedField === field ? 'Copié !' : 'Copier'}
    >
      {copiedField === field
        ? <CheckIcon className="h-4 w-4 text-success" />
        : <ClipboardDocumentIcon className="h-4 w-4 opacity-50 hover:opacity-100" />}
    </button>
  );

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-md w-full">
        {/* Header */}
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="p-3 bg-success/10 rounded-full">
            <CheckCircleIcon className="h-10 w-10 text-success" />
          </div>
          <h3 className="font-bold text-xl">Élève ajouté avec succès !</h3>
          <p className="text-base-content/50 text-sm leading-relaxed">
            Transmettez ces identifiants à l'élève.
          </p>
          <div className="alert alert-warning py-2 text-xs">
            <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
            <span>Le mot de passe ne sera <strong>plus affiché</strong> après fermeture de cette fenêtre.</span>
          </div>
        </div>

        {/* Credentials */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl gap-3">
            <div className="min-w-0">
              <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider mb-0.5">Nom complet</p>
              <p className="font-semibold truncate">{student.name}</p>
            </div>
            <CopyBtn field="name" value={student.name} />
          </div>

          <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl gap-3">
            <div className="min-w-0">
              <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider mb-0.5">Matricule</p>
              <p className="font-bold font-mono text-lg tracking-widest">{student.matricule}</p>
            </div>
            <CopyBtn field="matricule" value={student.matricule} />
          </div>

          <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl gap-3">
            <div className="min-w-0">
              <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider mb-0.5">Email</p>
              <p className="font-semibold truncate">{student.email}</p>
            </div>
            <CopyBtn field="email" value={student.email} />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-warning/10 border-2 border-warning/40 rounded-xl gap-3">
            <div className="min-w-0">
              <p className="text-xs text-warning font-bold uppercase tracking-wider mb-0.5">Mot de passe</p>
              <p className="font-bold font-mono text-xl tracking-widest">{password}</p>
              <p className="text-xs text-base-content/40 mt-0.5">Par défaut = matricule si non défini</p>
            </div>
            <CopyBtn field="password" value={password} />
          </div>
        </div>

        {/* Boutons */}
        <div className="flex gap-2">
          <button
            onClick={copyAll}
            className={`btn flex-1 gap-2 ${copiedField === 'all' ? 'btn-success' : 'btn-outline'}`}
          >
            {copiedField === 'all'
              ? <><CheckIcon className="h-4 w-4" /> Copié !</>
              : <><ClipboardDocumentIcon className="h-4 w-4" /> Tout copier</>}
          </button>
          <button onClick={onClose} className="btn btn-primary flex-1">
            Fermer
          </button>
        </div>
      </div>
    </dialog>
  );
}

const PER_PAGE = 10;

// ─── Avatar initiales ─────────────────────────────────────────────────────────
function AvatarInitials({ name, size = 'sm' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';
  const colors = [
    'bg-primary text-primary-content',
    'bg-secondary text-secondary-content',
    'bg-accent text-accent-content',
    'bg-info text-info-content',
    'bg-success text-success-content',
  ];
  const color = colors[name?.charCodeAt(0) % colors.length] || colors[0];
  const sizeClass = size === 'lg' ? 'w-14 h-14 text-xl' : 'w-10 h-10 text-sm';
  return (
    <div className={`rounded-xl ${sizeClass} ${color} font-bold flex items-center justify-center shrink-0`}>
      {initials}
    </div>
  );
}

// ─── Modal Formulaire ─────────────────────────────────────────────────────────
function StudentModal({ student, onClose, onSave, classes, parents = [] }) {
  const isEdit = !!student;
  const [form, setForm] = useState({
    name: student?.name || '',
    email: student?.email || '',
    phone: student?.phone || '',
    birth_date: student?.birth_date || '',
    class_id: student?.class_id || '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone || null,
      birth_date: form.birth_date || null,
      class_id: form.class_id || null,
      parent_id: form.parent_id || null,
    };
    if (form.password) payload.password = form.password;

    try {
      await onSave({ ...payload, id: student?.id });
      if (isEdit) onClose();
    } catch (err) {
      if (err && typeof err === 'object' && !err.message) {
        setErrors(err);
      } else {
        toast.error('Erreur lors de la sauvegarde');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-lg w-full">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <AcademicCapIcon className="h-6 w-6 text-primary" />
            {isEdit ? "Modifier l'élève" : 'Nouvel élève'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {!isEdit && (
          <div className="alert alert-info py-2 mb-4 text-sm">
            <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
            <span>Le mot de passe par défaut sera le <strong>matricule</strong> généré automatiquement.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Nom complet <span className="text-error">*</span></span>
              </label>
              <input
                name="name" type="text"
                className={`input input-bordered focus:input-primary w-full ${errors.name ? 'input-error' : ''}`}
                value={form.name} onChange={handleChange}
                placeholder="Marie Anne Razanakoto" required
              />
              {errors.name && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.name) ? errors.name[0] : errors.name}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Email <span className="text-error">*</span></span>
              </label>
              <input
                name="email" type="email"
                className={`input input-bordered focus:input-primary w-full ${errors.email ? 'input-error' : ''}`}
                value={form.email} onChange={handleChange}
                placeholder="marie@ecole.fr" required
              />
              {errors.email && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.email) ? errors.email[0] : errors.email}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Téléphone</span>
              </label>
              <input
                name="phone" type="text"
                className="input input-bordered focus:input-primary w-full"
                value={form.phone} onChange={handleChange}
                placeholder="034 00 000 00"
              />
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Classe</span>
              </label>
              <select
                name="class_id"
                className={`select select-bordered focus:select-primary w-full ${errors.class_id ? 'select-error' : ''}`}
                value={form.class_id} onChange={handleChange}
              >
                <option value="">Choisir une classe...</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.class_id && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.class_id) ? errors.class_id[0] : errors.class_id}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Parent</span>
              </label>
              <select
                name="parent_id"
                className="select select-bordered focus:select-primary w-full"
                value={form.parent_id} onChange={handleChange}
              >
                <option value="">Choisir un parent...</option>
                {parents.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {p.email}</option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Date de naissance</span>
              </label>
              <input
                name="birth_date" type="date"
                className="input input-bordered focus:input-primary w-full"
                value={form.birth_date} onChange={handleChange}
              />
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">
                  {isEdit ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe (optionnel)'}
                </span>
              </label>
              <input
                name="password" type="password"
                className={`input input-bordered focus:input-primary w-full ${errors.password ? 'input-error' : ''}`}
                value={form.password} onChange={handleChange}
                placeholder={isEdit ? 'Laisser vide pour ne pas changer' : 'Par défaut : matricule auto'}
              />
              {errors.password && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.password) ? errors.password[0] : errors.password}
                  </span>
                </label>
              )}
            </div>
          </div>

          <div className="modal-action pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost">Annuler</button>
            <button type="submit" className={`btn btn-primary ${saving ? 'loading' : ''}`} disabled={saving}>
              {!saving && <PlusIcon className="h-4 w-4" />}
              {saving ? 'Enregistrement...' : (isEdit ? 'Modifier' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Modal Détail ─────────────────────────────────────────────────────────────
function StudentDetailModal({ student, onClose, onEdit }) {
  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Détail de l'élève</h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 mb-5 p-4 bg-base-200 rounded-xl">
          {student.avatar ? (
            <img
              src={`http://localhost:8000/storage/${student.avatar}`}
              alt="avatar"
              className="w-14 h-14 rounded-xl object-cover"
            />
          ) : (
            <AvatarInitials name={student.name} size="lg" />
          )}
          <div>
            <h4 className="font-bold text-lg">{student.name}</h4>
            <p className="text-base-content/60 text-sm">{student.email}</p>
            <div className="flex gap-2 mt-1 flex-wrap">
              {student.classe || student.badge ? (
                <span className={`badge text-xs ${
                  student.badge === 'redouble'  ? 'badge-error'   :
                  student.badge === 'promoted'  ? 'badge-success' :
                  student.badge === 'graduated' ? 'badge-warning' : 'badge-primary'
                }`}>
                  {student.badge === 'redouble'  && '🔄 '}
                  {student.badge === 'graduated' && '🎓 '}
                  {student.badge === 'promoted'  && '✅ '}
                  {student.classe ? student.classe.name : 'Diplômé'}
                </span>
              ) : (
                <span className="text-base-content/30 text-xs">—</span>
              )}
              <span className="badge badge-ghost badge-sm font-mono">
                {student.matricule || '—'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-0">
          {[
            { label: 'Téléphone',         value: student.phone },
            { label: 'Date de naissance', value: student.birth_date?.substring(0, 10) },
            { label: 'Adresse',           value: student.address },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2.5 border-b border-base-200 last:border-0">
              <span className="text-base-content/50 text-sm">{label}</span>
              <span className="font-medium text-sm">{value || '—'}</span>
            </div>
          ))}
        </div>

        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost btn-sm">Fermer</button>
          <button onClick={() => { onClose(); onEdit(student); }} className="btn btn-primary btn-sm">
            <PencilSquareIcon className="h-4 w-4" /> Modifier
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Students() {
  const [students,      setStudents]      = useState([]);
  const [classes,       setClasses]       = useState([]);
  const [loadingData,   setLoadingData]   = useState(true);
  const [search,        setSearch]        = useState('');
  const [filterClasse,  setFilterClasse]  = useState('');
  const [sortField,     setSortField]     = useState('name');
  const [sortDir,       setSortDir]       = useState('asc');
  const [page,          setPage]          = useState(1);
  const [modalAdd,      setModalAdd]      = useState(false);
  const [modalEdit,     setModalEdit]     = useState(null);
  const [modalDetail,   setModalDetail]   = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting,      setDeleting]      = useState(false);
  const [parents,       setParents]       = useState([]);
  const [credentials,   setCredentials]   = useState(null);

  useEffect(() => {
    Promise.all([
      axiosClient.get('/students'),
      axiosClient.get('/classes'),
      axiosClient.get('/parents'),
    ])
      .then(([studentsRes, classesRes, parentsRes]) => {
        setStudents(studentsRes.data);
        setClasses(classesRes.data);
        setParents(Array.isArray(parentsRes.data) ? parentsRes.data : []);
      })
      .catch(() => toast.error('Erreur de chargement des données'))
      .finally(() => setLoadingData(false));
  }, []);

  const totalStudents = students.length;
  const classCounts = classes.map(c => ({
    id: c.id,
    name: c.name,
    count: students.filter(s => s.class_id === c.id).length,
  }));

  const filtered = students
    .filter(s =>
      (!filterClasse || s.class_id === parseInt(filterClasse)) &&
      (
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        (s.matricule || '').toLowerCase().includes(search.toLowerCase())
      )
    )
    .sort((a, b) => {
      const av = sortField === 'classe' ? (a.classe?.name || '') : (a[sortField] || '');
      const bv = sortField === 'classe' ? (b.classe?.name || '') : (b[sortField] || '');
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
    setPage(1);
  };

  const handleSave = async (form) => {
    if (form.id) {
      const { data } = await axiosClient.put(`/students/${form.id}`, form);
      setStudents(prev => prev.map(s => s.id === form.id ? data.student : s));
      toast.success('Élève modifié avec succès !');
    } else {
      const { data } = await axiosClient.post('/students', form);
      setStudents(prev => [data.student, ...prev]);
      setCredentials({ student: data.student, password: data.plain_password });
    }
    setPage(1);
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/students/${id}`);
      setStudents(prev => prev.filter(s => s.id !== id));
      toast.success('Élève supprimé avec succès');
      setDeleteConfirm(null);
    } catch {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const SortIcon = ({ field }) => (
    <ChevronUpDownIcon
      className={`h-4 w-4 inline ml-1 transition-opacity ${sortField === field ? 'opacity-100 text-primary' : 'opacity-30'}`}
    />
  );

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (loadingData) return <StudentsSkeleton />;

  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <AcademicCapIcon className="h-7 w-7 text-primary" />
            Élèves
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {totalStudents} élève{totalStudents > 1 ? 's' : ''} inscrits
          </p>
        </div>
        <button onClick={() => setModalAdd(true)} className="btn btn-primary gap-2 shadow-lg">
          <PlusIcon className="h-5 w-5" />
          Ajouter un élève
        </button>
      </div>

      {/* ── Stats cards ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <UserGroupIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStudents}</p>
                <p className="text-xs text-base-content/50">Total</p>
              </div>
            </div>
          </div>
        </div>
        {classCounts.map(({ id, name, count }) => (
          <div key={id} className="card bg-base-100 shadow border border-base-200">
            <div className="card-body p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <AcademicCapIcon className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-xs text-base-content/50">{name}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Recherche + filtre ─────────────────────────────── */}
      <div className="card bg-base-100 shadow border border-base-200">
        <div className="card-body p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="input input-bordered flex items-center gap-2 flex-1 focus-within:input-primary">
              <MagnifyingGlassIcon className="h-4 w-4 opacity-50" />
              <input
                type="text"
                placeholder="Rechercher par nom, email, matricule..."
                className="grow"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
              {search && (
                <button onClick={() => setSearch('')}>
                  <XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" />
                </button>
              )}
            </label>

            <div className="flex items-center gap-2">
              <FunnelIcon className="h-4 w-4 text-base-content/40 shrink-0" />
              <select
                className="select select-bordered focus:select-primary"
                value={filterClasse}
                onChange={e => { setFilterClasse(e.target.value); setPage(1); }}
              >
                <option value="">Toutes les classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          {(search || filterClasse) && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-xs text-base-content/50">
                {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
              </span>
              {search && (
                <div className="badge badge-ghost gap-1">
                  "{search}"
                  <XMarkIcon className="h-3 w-3 cursor-pointer" onClick={() => setSearch('')} />
                </div>
              )}
              {filterClasse && (
                <div className="badge badge-primary badge-outline gap-1">
                  {classes.find(c => c.id === parseInt(filterClasse))?.name}
                  <XMarkIcon className="h-3 w-3 cursor-pointer" onClick={() => setFilterClasse('')} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────── */}
      <div className="card bg-base-100 shadow border border-base-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr className="bg-base-200/60 text-base-content/70 text-xs uppercase tracking-wider">
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('name')}>
                  Élève <SortIcon field="name" />
                </th>
                <th className="cursor-pointer hover:text-primary hidden sm:table-cell" onClick={() => handleSort('matricule')}>
                  Matricule <SortIcon field="matricule" />
                </th>
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('classe')}>
                  Classe <SortIcon field="classe" />
                </th>
                <th className="hidden md:table-cell">Téléphone</th>
                <th className="hidden md:table-cell">Parent</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-base-content/40">
                    <AcademicCapIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Aucun élève trouvé</p>
                    {!search && !filterClasse && (
                      <button onClick={() => setModalAdd(true)} className="btn btn-primary btn-sm mt-3">
                        <PlusIcon className="h-4 w-4" /> Ajouter le premier élève
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                paginated.map((student) => (
                  <tr key={student.id} className="hover:bg-base-200/40 transition-colors group">
                    <td>
                      <div className="flex items-center gap-3">
                        {student.avatar ? (
                          <img
                            src={`http://localhost:8000/storage/${student.avatar}`}
                            alt="avatar"
                            className="w-10 h-10 rounded-xl object-cover"
                          />
                        ) : (
                          <AvatarInitials name={student.name} />
                        )}
                        <div>
                          <p className="font-semibold text-sm">{student.name}</p>
                          <p className="text-xs text-base-content/50">{student.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="hidden sm:table-cell">
                      <span className="badge badge-ghost font-mono text-xs">
                        {student.matricule || '—'}
                      </span>
                    </td>

                    <td>
                      {student.classe || student.badge ? (
                        <span className={`badge text-xs ${
                          student.badge === 'redouble'  ? 'badge-error'   :
                          student.badge === 'promoted'  ? 'badge-success' :
                          student.badge === 'graduated' ? 'badge-warning' : 'badge-primary'
                        }`}>
                          {student.badge === 'redouble'  && '🔄 '}
                          {student.badge === 'graduated' && '🎓 '}
                          {student.badge === 'promoted'  && '✅ '}
                          {student.classe ? student.classe.name : 'Diplômé'}
                        </span>
                      ) : (
                        <span className="text-base-content/30 text-xs">—</span>
                      )}
                    </td>

                    <td className="hidden md:table-cell text-sm text-base-content/60">
                      {student.phone || '—'}
                    </td>

                    <td className="hidden md:table-cell text-sm text-base-content/60">
                      {student.parent?.name || '—'}
                    </td>

                    <td>
                      <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip" data-tip="Voir"
                          onClick={() => setModalDetail(student)}
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip text-info" data-tip="Modifier"
                          onClick={() => setModalEdit(student)}
                        >
                          <PencilSquareIcon className="h-4 w-4" />
                        </button>
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip text-error" data-tip="Supprimer"
                          onClick={() => setDeleteConfirm(student)}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
            <p className="text-sm text-base-content/50">
              Page {page} sur {totalPages} · {filtered.length} résultats
            </p>
            <div className="join">
              <button
                className="join-item btn btn-sm btn-ghost"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`join-item btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="join-item btn btn-sm btn-ghost"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modals ─────────────────────────────────────────── */}
      {modalAdd && (
        <StudentModal
          onClose={() => setModalAdd(false)}
          onSave={handleSave}
          classes={classes}
          parents={parents}
        />
      )}
      {modalEdit && (
        <StudentModal
          student={modalEdit}
          onClose={() => setModalEdit(null)}
          onSave={handleSave}
          classes={classes}
          parents={parents}
        />
      )}
      {modalDetail && (
        <StudentDetailModal
          student={modalDetail}
          onClose={() => setModalDetail(null)}
          onEdit={(s) => setModalEdit(s)}
        />
      )}

      {credentials && (
        <CredentialsModal
          student={credentials.student}
          password={credentials.password}
          onClose={() => {
            setCredentials(null);
            setModalAdd(false);
          }}
        />
      )}

      {/* ── Confirmation suppression ────────────────────────── */}
      {deleteConfirm && (
        <dialog open className="modal modal-open">
          <div className="modal-box max-w-sm">
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="p-3 bg-error/10 rounded-full">
                <TrashIcon className="h-8 w-8 text-error" />
              </div>
              <h3 className="font-bold text-lg">Supprimer l'élève ?</h3>
              <p className="text-base-content/60 text-sm">
                <strong>{deleteConfirm.name}</strong> sera définitivement supprimé.
                Cette action est irréversible.
              </p>
            </div>
            <div className="modal-action justify-center gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-ghost" disabled={deleting}>
                Annuler
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className={`btn btn-error gap-2 ${deleting ? 'loading' : ''}`}
                disabled={deleting}
              >
                {!deleting && <TrashIcon className="h-4 w-4" />}
                {deleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
          <div className="modal-backdrop bg-black/40" onClick={() => !deleting && setDeleteConfirm(null)} />
        </dialog>
      )}
    </div>
  );
}