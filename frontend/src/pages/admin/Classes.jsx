import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  RectangleStackIcon,
  XMarkIcon,
  EyeIcon,
  ExclamationCircleIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserIcon,
  CalendarDaysIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

const LEVELS = ['Maternelle', 'Primaire', 'Collège', 'Lycée'];

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
  return (
    <div
      className={`animate-pulse bg-base-200 rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Classes Skeleton ──────────────────────────────────────────────────────────
function ClassesSkeleton() {
  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Sk className="h-8 w-36" />
          <Sk className="h-4 w-52" />
        </div>
        <Sk className="h-11 w-40 rounded-lg" />
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Sk className="h-12 flex-1 rounded-lg" />
        <Sk className="h-12 w-44 rounded-lg" />
      </div>

      {/* Grid cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="card bg-base-100 border border-base-200 shadow"
            style={{ animationDelay: `${i * 55}ms` }}
          >
            <div className="card-body p-4 gap-3">
              {/* Header */}
              <div className="flex items-start justify-between">
                <Sk className="w-10 h-10 rounded-xl" style={{ animationDelay: `${i * 55}ms` }} />
                <div className="flex flex-col items-end gap-1">
                  <Sk className="h-5 w-16 rounded-full" style={{ animationDelay: `${i * 55 + 20}ms` }} />
                  <Sk className="h-4 w-14 rounded-full" style={{ animationDelay: `${i * 55 + 35}ms` }} />
                </div>
              </div>

              {/* Nom */}
              <div className="space-y-1.5">
                <Sk className="h-6 w-24" style={{ animationDelay: `${i * 55 + 40}ms` }} />
                <Sk className="h-3 w-full" style={{ animationDelay: `${i * 55 + 55}ms` }} />
              </div>

              {/* Room */}
              <div className="flex items-center gap-1.5">
                <Sk className="w-3.5 h-3.5 rounded shrink-0" />
                <Sk className="h-3 w-28" style={{ animationDelay: `${i * 55 + 60}ms` }} />
              </div>

              {/* Teacher */}
              <div className="flex items-center gap-1.5">
                <Sk className="w-3.5 h-3.5 rounded shrink-0" />
                <Sk className="h-3 w-32" style={{ animationDelay: `${i * 55 + 70}ms` }} />
              </div>

              {/* Students count */}
              <div className="flex items-center gap-1.5">
                <Sk className="w-4 h-4 rounded shrink-0" />
                <Sk className="h-4 w-16" style={{ animationDelay: `${i * 55 + 80}ms` }} />
              </div>

              {/* Actions */}
              <div className="flex gap-1 pt-1 border-t border-base-200">
                <Sk className="h-7 flex-1 rounded-lg" style={{ animationDelay: `${i * 55 + 90}ms` }} />
                <Sk className="h-7 flex-1 rounded-lg" style={{ animationDelay: `${i * 55 + 100}ms` }} />
                <Sk className="h-7 flex-1 rounded-lg" style={{ animationDelay: `${i * 55 + 110}ms` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Avatar initiales ──────────────────────────────────────────────────────────
function AvatarInitials({ name, size = 'sm' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';
  const colors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-info', 'bg-success'];
  const color  = colors[name?.charCodeAt(0) % colors.length];
  const sizeClass = size === 'lg' ? 'w-10 h-10 text-sm' : 'w-7 h-7 text-xs';
  return (
    <div className={`rounded-lg ${sizeClass} ${color} text-white font-bold flex items-center justify-center shrink-0`}>
      {initials}
    </div>
  );
}

// ─── Modal Formulaire ──────────────────────────────────────────────────────────
function ClasseModal({ classe, onClose, onSave, teachers = [] }) {
  const isEdit = !!classe;
  const [form, setForm] = useState({
    name:             classe?.name             || '',
    level:            classe?.level            || '',
    room:             classe?.room             || '',
    academic_year_id: classe?.academic_year_id || '',
    teacher_id:       classe?.teacher_id       || '',
    description:      classe?.description      || '',
  });
  const [errors, setErrors]         = useState({});
  const [saving, setSaving]         = useState(false);
  const [academicYears, setAcademicYears] = useState([]);
  const [loadingYears, setLoadingYears]   = useState(true);

  useEffect(() => {
    axiosClient.get('/academic-years')
      .then(({ data }) => {
        setAcademicYears(data);
        const activeYear = data.find(y => y.is_active);
        if (activeYear && !classe) {
          setForm(prev => ({ ...prev, academic_year_id: activeYear.id }));
        }
      })
      .catch(() => toast.error('Erreur chargement années'))
      .finally(() => setLoadingYears(false));
  }, [classe]);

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
      name:        form.name,
      level:       form.level       || null,
      room:        form.room        || null,
      teacher_id:  form.teacher_id  || null,
      description: form.description || null,
    };
    try {
      await onSave({ ...payload, id: classe?.id });
      toast.success(isEdit ? 'Classe modifiée !' : 'Classe créée !');
      onClose();
    } catch (err) {
      if (err && typeof err === 'object' && !err.message) {
        setErrors(err);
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
            <RectangleStackIcon className="h-6 w-6 text-primary" />
            {isEdit ? 'Modifier la classe' : 'Nouvelle classe'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold">Nom de la classe <span className="text-error">*</span></span>
              </label>
              <input
                name="name" type="text"
                className={`input input-bordered focus:input-primary w-full ${errors.name ? 'input-error' : ''}`}
                value={form.name} onChange={handleChange} placeholder="6ème A" required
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
                <span className="label-text font-semibold">Niveau</span>
                <span className="label-text-alt text-base-content/40">Optionnel</span>
              </label>
              <select name="level" className="select select-bordered focus:select-primary w-full" value={form.level} onChange={handleChange}>
                <option value="">Choisir...</option>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Année académique</span>
                <span className="label-text-alt text-base-content/40">Auto</span>
              </label>
              {loadingYears ? (
                <div className="skeleton h-12 w-full"></div>
              ) : (
                <div className="input input-bordered flex items-center gap-2 bg-base-200">
                  <CalendarDaysIcon className="h-4 w-4 opacity-40" />
                  <span className="text-sm">{academicYears.find(y => y.is_active)?.name || 'Année active'}</span>
                </div>
              )}
              <label className="label py-0.5">
                <span className="label-text-alt text-base-content/40">Assignée automatiquement à l'année active</span>
              </label>
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold">Salle de cours</span>
                <span className="label-text-alt text-base-content/40">Optionnel</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
                <MapPinIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input name="room" type="text" className="grow" value={form.room} onChange={handleChange} placeholder="Salle 12, Bâtiment A..." />
              </label>
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold">Professeur principal</span>
                <span className="label-text-alt text-base-content/40">Optionnel</span>
              </label>
              <select name="teacher_id" className="select select-bordered focus:select-primary w-full" value={form.teacher_id} onChange={handleChange}>
                <option value="">Aucun professeur assigné</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name} {t.subject ? `— ${t.subject}` : `— ${t.email}`}</option>
                ))}
              </select>
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold">Description</span>
                <span className="label-text-alt text-base-content/40">Optionnel</span>
              </label>
              <textarea
                name="description"
                className="textarea textarea-bordered focus:textarea-primary w-full"
                value={form.description} onChange={handleChange}
                placeholder="Informations supplémentaires sur la classe..." rows={2}
              />
            </div>
          </div>

          <div className="modal-action pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost">Annuler</button>
            <button type="submit" className={`btn btn-primary ${saving ? 'loading' : ''}`} disabled={saving}>
              {!saving && <PlusIcon className="h-4 w-4" />}
              {saving ? 'Enregistrement...' : (isEdit ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Modal Détail ──────────────────────────────────────────────────────────────
function ClasseDetailModal({ classe, onClose, onEdit }) {
  const [detail,  setDetail]  = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get(`/classes/${classe.id}`)
      .then(({ data }) => setDetail(data))
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [classe.id]);

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-lg w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <RectangleStackIcon className="h-5 w-5 text-primary" />
            {classe.name}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          /* Skeleton inside modal detail */
          <div className="space-y-4">
            {/* Info grid */}
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 bg-base-200 rounded-xl">
                  <Sk className="w-4 h-4 rounded shrink-0" style={{ animationDelay: `${i * 60}ms` }} />
                  <div className="space-y-1.5 flex-1">
                    <Sk className="h-3 w-12" style={{ animationDelay: `${i * 60 + 20}ms` }} />
                    <Sk className="h-4 w-20" style={{ animationDelay: `${i * 60 + 40}ms` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Teacher */}
            <div className="flex items-center gap-3 p-3 bg-base-200 rounded-xl">
              <Sk className="w-10 h-10 rounded-lg shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Sk className="h-3 w-28" />
                <Sk className="h-4 w-36" />
                <Sk className="h-3 w-24" />
              </div>
            </div>

            {/* Students list */}
            <div className="space-y-2">
              <Sk className="h-3 w-24" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg">
                  <Sk className="w-7 h-7 rounded-lg shrink-0" style={{ animationDelay: `${i * 50}ms` }} />
                  <div className="space-y-1 flex-1">
                    <Sk className="h-3.5 w-32" style={{ animationDelay: `${i * 50 + 20}ms` }} />
                    <Sk className="h-3 w-20" style={{ animationDelay: `${i * 50 + 40}ms` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {detail?.level && (
                <div className="flex items-center gap-2 p-2.5 bg-base-200 rounded-xl">
                  <AcademicCapIcon className="h-4 w-4 text-primary opacity-60" />
                  <div>
                    <p className="text-xs text-base-content/40">Niveau</p>
                    <p className="text-sm font-semibold">{detail.level}</p>
                  </div>
                </div>
              )}
              {detail?.academic_year && (
                <div className="flex items-center gap-2 p-2.5 bg-base-200 rounded-xl">
                  <CalendarDaysIcon className="h-4 w-4 text-primary opacity-60" />
                  <div>
                    <p className="text-xs text-base-content/40">Année</p>
                    <p className="text-sm font-semibold">{detail.academic_year.name || detail.academic_year}</p>
                  </div>
                </div>
              )}
              {detail?.room && (
                <div className="flex items-center gap-2 p-2.5 bg-base-200 rounded-xl">
                  <MapPinIcon className="h-4 w-4 text-primary opacity-60" />
                  <div>
                    <p className="text-xs text-base-content/40">Salle</p>
                    <p className="text-sm font-semibold">{detail.room}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 p-2.5 bg-base-200 rounded-xl">
                <UserGroupIcon className="h-4 w-4 text-primary opacity-60" />
                <div>
                  <p className="text-xs text-base-content/40">Élèves</p>
                  <p className="text-sm font-semibold">{detail?.students_count || 0}</p>
                </div>
              </div>
            </div>

            {detail?.teacher && (
              <div className="flex items-center gap-3 p-3 bg-base-200 rounded-xl mb-4">
                <AvatarInitials name={detail.teacher.name} size="lg" />
                <div className="min-w-0">
                  <p className="text-xs text-base-content/40">Professeur principal</p>
                  <p className="text-sm font-semibold truncate">{detail.teacher.name}</p>
                  <p className="text-xs text-base-content/50 truncate">{detail.teacher.subject || detail.teacher.email}</p>
                </div>
              </div>
            )}

            {detail?.description && (
              <p className="text-sm text-base-content/60 mb-4 p-3 bg-base-200 rounded-xl">{detail.description}</p>
            )}

            {detail?.students?.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-base-content/40 uppercase tracking-wider mb-2">
                  Élèves ({detail.students.length})
                </p>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {detail.students.map(s => (
                    <div key={s.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-base-200 transition-colors">
                      <AvatarInitials name={s.name} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-none truncate">{s.name}</p>
                        <p className="text-xs text-base-content/40 font-mono">{s.matricule}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-base-content/30">
                <AcademicCapIcon className="h-8 w-8 mx-auto mb-1 opacity-40" />
                <p className="text-sm">Aucun élève dans cette classe</p>
              </div>
            )}
          </>
        )}

        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost btn-sm">Fermer</button>
          <button onClick={() => { onClose(); onEdit(classe); }} className="btn btn-primary btn-sm">
            <PencilSquareIcon className="h-4 w-4" /> Modifier
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Page principale ───────────────────────────────────────────────────────────
export default function Classes() {
  const [classes,       setClasses]       = useState([]);
  const [teachers,      setTeachers]      = useState([]);
  const [loadingData,   setLoadingData]   = useState(true);
  const [search,        setSearch]        = useState('');
  const [filterLevel,   setFilterLevel]   = useState('');
  const [modalAdd,      setModalAdd]      = useState(false);
  const [modalEdit,     setModalEdit]     = useState(null);
  const [modalDetail,   setModalDetail]   = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  useEffect(() => {
    Promise.all([
      axiosClient.get('/classes'),
      axiosClient.get('/teachers').catch(() => ({ data: [] })),
    ])
      .then(([classesRes, teachersRes]) => {
        setClasses(classesRes.data);
        setTeachers(teachersRes.data);
      })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoadingData(false));
  }, []);

  const filtered = classes.filter(c =>
    (!filterLevel || c.level === filterLevel) &&
    (
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.academic_year || '').includes(search) ||
      (c.room || '').toLowerCase().includes(search.toLowerCase())
    )
  );

  const availableLevels = [...new Set(classes.map(c => c.level).filter(Boolean))];
  const totalStudents   = classes.reduce((sum, c) => sum + (c.students_count || 0), 0);

  const handleSave = async (form) => {
    try {
      if (form.id) {
        const { data } = await axiosClient.put(`/classes/${form.id}`, form);
        setClasses(prev => prev.map(c => c.id === form.id ? data.classe : c));
      } else {
        const { data } = await axiosClient.post('/classes', form);
        setClasses(prev => [...prev, data.classe].sort((a, b) => a.name.localeCompare(b.name)));
      }
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) throw errors;
      throw new Error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/classes/${id}`);
      setClasses(prev => prev.filter(c => c.id !== id));
      toast.success('Classe supprimée');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (loadingData) return <ClassesSkeleton />;

  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* ── Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <RectangleStackIcon className="h-7 w-7 text-primary" />
            Classes
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {classes.length} classe{classes.length > 1 ? 's' : ''} · {totalStudents} élèves au total
          </p>
        </div>
        <button onClick={() => setModalAdd(true)} className="btn btn-primary gap-2 shadow-lg">
          <PlusIcon className="h-5 w-5" />
          Nouvelle classe
        </button>
      </div>

      {/* ── Recherche + filtre ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="input input-bordered flex items-center gap-2 focus-within:input-primary flex-1">
          <MagnifyingGlassIcon className="h-4 w-4 opacity-50" />
          <input
            type="text" placeholder="Rechercher une classe, salle..."
            className="grow" value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')}>
              <XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" />
            </button>
          )}
        </label>
        {availableLevels.length > 0 && (
          <select
            className="select select-bordered focus:select-primary"
            value={filterLevel} onChange={e => setFilterLevel(e.target.value)}
          >
            <option value="">Tous les niveaux</option>
            {availableLevels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        )}
      </div>

      {/* ── Grid ─────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body items-center text-center py-16">
            <RectangleStackIcon className="h-12 w-12 opacity-20 mb-2" />
            <p className="font-medium text-base-content/50">Aucune classe trouvée</p>
            {!search && !filterLevel && (
              <button onClick={() => setModalAdd(true)} className="btn btn-primary btn-sm mt-3">
                <PlusIcon className="h-4 w-4" /> Créer la première classe
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((classe) => (
            <div
              key={classe.id}
              className="card bg-base-100 shadow border border-base-200 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="card-body p-4 gap-3">
                <div className="flex items-start justify-between">
                  <div className="p-2.5 bg-primary/10 rounded-xl">
                    <RectangleStackIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {classe.level && <span className="badge badge-ghost badge-sm">{classe.level}</span>}
                    {classe.academic_year && (
                      <span className="badge badge-outline badge-xs">
                        {classe.academic_year.name || classe.academic_year}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg leading-none">{classe.name}</h3>
                  {classe.description && (
                    <p className="text-xs text-base-content/50 mt-1 line-clamp-2">{classe.description}</p>
                  )}
                </div>

                {classe.room && (
                  <div className="flex items-center gap-1.5">
                    <MapPinIcon className="h-3.5 w-3.5 text-base-content/30 shrink-0" />
                    <span className="text-xs text-base-content/50 truncate">{classe.room}</span>
                  </div>
                )}

                {classe.teacher && (
                  <div className="flex items-center gap-1.5">
                    <UserIcon className="h-3.5 w-3.5 text-base-content/30 shrink-0" />
                    <span className="text-xs text-base-content/50 truncate">{classe.teacher.name}</span>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <UserGroupIcon className="h-4 w-4 text-base-content/40" />
                  <span className="text-sm font-semibold">{classe.students_count || 0}</span>
                  <span className="text-xs text-base-content/40">
                    élève{(classe.students_count || 0) > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex gap-1 pt-1 border-t border-base-200 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setModalDetail(classe)} className="btn btn-ghost btn-xs flex-1 gap-1">
                    <EyeIcon className="h-3.5 w-3.5" /> Voir
                  </button>
                  <button onClick={() => setModalEdit(classe)} className="btn btn-ghost btn-xs flex-1 gap-1 text-info">
                    <PencilSquareIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Modifier</span>
                  </button>
                  <button onClick={() => setDeleteConfirm(classe)} className="btn btn-ghost btn-xs flex-1 gap-1 text-error">
                    <TrashIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Supprimer</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modals ───────────────────────────────────────── */}
      {modalAdd    && <ClasseModal onClose={() => setModalAdd(false)} onSave={handleSave} teachers={teachers} />}
      {modalEdit   && <ClasseModal classe={modalEdit} onClose={() => setModalEdit(null)} onSave={handleSave} teachers={teachers} />}
      {modalDetail && <ClasseDetailModal classe={modalDetail} onClose={() => setModalDetail(null)} onEdit={(c) => setModalEdit(c)} />}

      {deleteConfirm && (
        <dialog open className="modal modal-open">
          <div className="modal-box max-w-sm">
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="p-3 bg-error/10 rounded-full">
                <TrashIcon className="h-8 w-8 text-error" />
              </div>
              <h3 className="font-bold text-lg">Supprimer la classe ?</h3>
              <p className="text-base-content/60 text-sm">
                <strong>{deleteConfirm.name}</strong> sera définitivement supprimée.
              </p>
              {(deleteConfirm.students_count || 0) > 0 && (
                <div className="alert alert-warning py-2 text-sm">
                  <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                  <span>
                    Cette classe contient <strong>{deleteConfirm.students_count} élève(s)</strong>.
                    Retirez-les avant de supprimer.
                  </span>
                </div>
              )}
            </div>
            <div className="modal-action justify-center gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-ghost" disabled={deleting}>Annuler</button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className={`btn btn-error gap-2 ${deleting ? 'loading' : ''}`}
                disabled={deleting || (deleteConfirm.students_count || 0) > 0}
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