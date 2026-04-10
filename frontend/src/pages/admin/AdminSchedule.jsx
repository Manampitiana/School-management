import React, { useState, useEffect, useMemo } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  CalendarDaysIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  ExclamationCircleIcon,
  ClockIcon,
  UserIcon,
  MapPinIcon,
  BookOpenIcon,
  AcademicCapIcon,
  FunnelIcon,
  TableCellsIcon,
  ListBulletIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';

// ─── Config ───────────────────────────────────────────────────────────────────
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const HOURS = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];

const TIME_OPTIONS = [
  '07:00','07:30','08:00','08:30','09:00','09:30',
  '10:00','10:30','11:00','11:30','12:00','12:30',
  '13:00','13:30','14:00','14:30','15:00','15:30',
  '16:00','16:30','17:00','17:30','18:00',
];

const SUBJECT_COLORS = [
  { bg: 'bg-primary/15',   border: 'border-primary/40',   text: 'text-primary',   dot: 'bg-primary',   value: 'primary'   },
  { bg: 'bg-secondary/15', border: 'border-secondary/40', text: 'text-secondary', dot: 'bg-secondary', value: 'secondary' },
  { bg: 'bg-accent/15',    border: 'border-accent/40',    text: 'text-accent',    dot: 'bg-accent',    value: 'accent'    },
  { bg: 'bg-success/15',   border: 'border-success/40',   text: 'text-success',   dot: 'bg-success',   value: 'success'   },
  { bg: 'bg-warning/15',   border: 'border-warning/40',   text: 'text-warning',   dot: 'bg-warning',   value: 'warning'   },
  { bg: 'bg-info/15',      border: 'border-info/40',      text: 'text-info',      dot: 'bg-info',      value: 'info'      },
  { bg: 'bg-error/15',     border: 'border-error/40',     text: 'text-error',     dot: 'bg-error',     value: 'error'     },
];

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function getColorBySubject(subject, colorMap) {
  return colorMap[subject] || SUBJECT_COLORS[0];
}

function getToday() {
  const js = new Date().getDay();
  const map = { 1:0, 2:1, 3:2, 4:3, 5:4, 6:5 };
  return map[js] ?? 0;
}

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
  return (
    <div
      className={`animate-pulse bg-base-200 rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Skeleton grille EDT ───────────────────────────────────────────────────────
function ScheduleGridSkeleton() {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Header jours */}
        <div className="grid mb-1" style={{ gridTemplateColumns: '64px repeat(6, 1fr)' }}>
          <div />
          {Array.from({ length: 6 }).map((_, i) => (
            <Sk
              key={i}
              className="h-8 mx-0.5 rounded-lg"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>

        {/* Corps grille */}
        <div className="grid relative" style={{ gridTemplateColumns: '64px repeat(6, 1fr)', height: '640px' }}>
          {/* Colonne heures */}
          <div className="relative space-y-0">
            {HOURS.map((h, i) => (
              <Sk
                key={h}
                className="h-3 w-10 absolute right-2"
                style={{
                  top: `${((timeToMinutes(h) - timeToMinutes('07:00')) / (timeToMinutes('18:00') - timeToMinutes('07:00'))) * 100}%`,
                  transform: 'translateY(-50%)',
                  animationDelay: `${i * 40}ms`,
                }}
              />
            ))}
          </div>

          {/* Colonnes jours avec blocs cours skeleton */}
          {Array.from({ length: 6 }).map((_, dayIdx) => (
            <div key={dayIdx} className="relative mx-0.5">
              {/* Lignes horizontales grises */}
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="absolute left-0 right-0 border-t border-base-200/70"
                  style={{
                    top: `${((timeToMinutes(h) - timeToMinutes('07:00')) / (timeToMinutes('18:00') - timeToMinutes('07:00'))) * 100}%`,
                  }}
                />
              ))}
              {/* Blocs cours aléatoires */}
              {[
                { top: 9, height: 18 },
                { top: 36, height: 27 },
                { top: 72, height: 18 },
              ].filter((_, i) => (dayIdx + i) % 3 !== 2).map((block, bi) => (
                <Sk
                  key={bi}
                  className="absolute inset-x-0 rounded-lg"
                  style={{
                    top: `${block.top}%`,
                    height: `${block.height}%`,
                    animationDelay: `${(dayIdx * 3 + bi) * 60}ms`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Skeleton liste EDT ────────────────────────────────────────────────────────
function ScheduleListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, dayIdx) => (
        <div key={dayIdx}>
          <div className="flex items-center gap-2 mb-2">
            <Sk className="h-6 w-16 rounded-full" style={{ animationDelay: `${dayIdx * 60}ms` }} />
            <Sk className="h-4 w-12" style={{ animationDelay: `${dayIdx * 60 + 20}ms` }} />
          </div>
          <div className="space-y-2">
            {Array.from({ length: dayIdx % 2 === 0 ? 3 : 2 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-xl border border-base-200 bg-base-100"
                style={{ animationDelay: `${(dayIdx * 3 + i) * 50}ms` }}
              >
                <Sk className="w-1 self-stretch rounded-full shrink-0" style={{ minHeight: '40px', width: '4px' }} />
                <div className="flex-1 space-y-1.5">
                  <Sk className="h-4 w-32" />
                  <div className="flex gap-3">
                    <Sk className="h-3 w-20" />
                    <Sk className="h-3 w-24" />
                    <Sk className="h-3 w-16" />
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Sk className="w-7 h-7 rounded-full" />
                  <Sk className="w-7 h-7 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Skeleton page complète (chargement initial classes/teachers) ──────────────
function AdminScheduleSkeleton() {
  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Sk className="h-8 w-56" />
          <Sk className="h-4 w-44" />
        </div>
        <Sk className="h-11 w-40 rounded-lg" />
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Sk className="h-12 w-52 rounded-lg" />
        <div className="join flex gap-0">
          <Sk className="h-9 w-24 rounded-l-lg" />
          <Sk className="h-9 w-24 rounded-r-lg" style={{ animationDelay: '40ms' }} />
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-4 space-y-2">
              <Sk className="h-3 w-28" style={{ animationDelay: `${i * 60}ms` }} />
              <Sk className="h-9 w-16" style={{ animationDelay: `${i * 60 + 30}ms` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Card principale — grille */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-4 lg:p-5 space-y-4">
          {/* Titre classe + légende */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-base-200">
            <div className="flex items-center gap-2">
              <Sk className="h-5 w-5 rounded" />
              <Sk className="h-5 w-24" />
              <Sk className="h-5 w-14 rounded-full" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {Array.from({ length: 4 }).map((_, i) => (
                <Sk key={i} className="h-6 w-20 rounded-full" style={{ animationDelay: `${i * 50}ms` }} />
              ))}
            </div>
          </div>

          {/* Grille EDT */}
          <ScheduleGridSkeleton />
        </div>
      </div>
    </div>
  );
}

// ─── Modal Formulaire ─────────────────────────────────────────────────────────
function ScheduleModal({ schedule, onClose, onSave, classes, teachers }) {
  const isEdit = !!schedule;
  const [form, setForm] = useState({
    class_id:    schedule?.class_id    || '',
    teacher_id:  schedule?.teacher_id  || '',
    subject:     schedule?.subject     || '',
    day:         schedule?.day         || 'Lundi',
    start_time:  schedule?.start_time  || '08:00',
    end_time:    schedule?.end_time    || '10:00',
    room:        schedule?.room        || '',
    color:       schedule?.color       || '',
    description: schedule?.description || '',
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
      class_id:    form.class_id   || null,
      teacher_id:  form.teacher_id || null,
      subject:     form.subject,
      day:         form.day,
      start_time:  form.start_time,
      end_time:    form.end_time,
      room:        form.room        || null,
      color:       form.color       || null,
      description: form.description || null,
    };

    try {
      await onSave({ ...payload, id: schedule?.id });
      onClose();
    } catch (err) {
      if (err && typeof err === 'object' && !err.message) {
        setErrors(err);
      } else {
        toast.error(err?.message || 'Erreur lors de la sauvegarde');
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
            <CalendarDaysIcon className="h-6 w-6 text-primary" />
            {isEdit ? 'Modifier le cours' : 'Ajouter un cours'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Classe <span className="text-error">*</span></span>
              </label>
              <select
                name="class_id"
                className={`select select-bordered focus:select-primary w-full ${errors.class_id ? 'select-error' : ''}`}
                value={form.class_id} onChange={handleChange} required
              >
                <option value="">Choisir une classe...</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.level ? `— ${c.level}` : ''}</option>
                ))}
              </select>
              {errors.class_id && <label className="label py-0.5"><span className="label-text-alt text-error">{errors.class_id[0]}</span></label>}
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Matière <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.subject ? 'input-error' : ''}`}>
                <BookOpenIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input
                  name="subject" type="text" className="grow"
                  placeholder="Mathématiques, Français..."
                  value={form.subject} onChange={handleChange} required
                />
              </label>
              {errors.subject && <label className="label py-0.5"><span className="label-text-alt text-error">{errors.subject[0]}</span></label>}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Jour <span className="text-error">*</span></span>
              </label>
              <select name="day" className="select select-bordered focus:select-primary w-full" value={form.day} onChange={handleChange}>
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Enseignant</span>
              </label>
              <select name="teacher_id" className="select select-bordered focus:select-primary w-full" value={form.teacher_id} onChange={handleChange}>
                <option value="">Aucun</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Début <span className="text-error">*</span></span>
              </label>
              <select
                name="start_time"
                className={`select select-bordered focus:select-primary w-full ${errors.start_time ? 'select-error' : ''}`}
                value={form.start_time}
                onChange={(e) => {
                  const newStart = e.target.value;
                  setForm(prev => ({
                    ...prev,
                    start_time: newStart,
                    end_time: prev.end_time <= newStart
                      ? (TIME_OPTIONS.find(t => t > newStart) || newStart)
                      : prev.end_time,
                  }));
                  if (errors.start_time) setErrors(prev => ({ ...prev, start_time: null }));
                }}
                required
              >
                {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.start_time && <label className="label py-0.5"><span className="label-text-alt text-error">{errors.start_time[0]}</span></label>}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Fin <span className="text-error">*</span></span>
              </label>
              <select
                name="end_time"
                className={`select select-bordered focus:select-primary w-full ${errors.end_time ? 'select-error' : ''}`}
                value={form.end_time} onChange={handleChange} required
              >
                {TIME_OPTIONS.filter(t => t > form.start_time).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.end_time && <label className="label py-0.5"><span className="label-text-alt text-error">{errors.end_time[0]}</span></label>}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Salle</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
                <MapPinIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input name="room" type="text" className="grow" placeholder="Salle A1, Labo..." value={form.room} onChange={handleChange} />
              </label>
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Couleur</span>
              </label>
              <div className="flex gap-2 flex-wrap">
                {SUBJECT_COLORS.map(c => (
                  <button
                    key={c.value} type="button"
                    onClick={() => setForm(prev => ({ ...prev, color: c.value }))}
                    className={`w-8 h-8 rounded-lg ${c.dot} border-2 transition-all ${
                      form.color === c.value ? 'border-base-content scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, color: '' }))}
                  className={`w-8 h-8 rounded-lg bg-base-200 border-2 text-xs font-bold transition-all ${
                    !form.color ? 'border-base-content' : 'border-transparent opacity-60'
                  }`}
                >
                  Auto
                </button>
              </div>
            </div>

            {errors.time && (
              <div className="col-span-2 alert alert-error py-2 text-sm">
                <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                {errors.time[0]}
              </div>
            )}
          </div>

          <div className="modal-action pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost">Annuler</button>
            <button type="submit" className={`btn btn-primary gap-2 ${saving ? 'loading' : ''}`} disabled={saving}>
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

// ─── Vue Grille Admin ─────────────────────────────────────────────────────────
function AdminGridView({ schedule, colorMap, onEdit, onDelete }) {
  const [mobileDay, setMobileDay] = useState(getToday());

  const byDay = useMemo(() => {
    const map = {};
    DAYS.forEach(d => { map[d] = []; });
    schedule.forEach(item => {
      if (map[item.day]) map[item.day].push(item);
    });
    return map;
  }, [schedule]);

  const todayIdx = getToday();
  const minH     = timeToMinutes('07:00');
  const totalH   = timeToMinutes('18:00') - minH;

  const getStyle = (item) => {
    const top    = ((timeToMinutes(item.start_time) - minH) / totalH) * 100;
    const height = ((timeToMinutes(item.end_time) - timeToMinutes(item.start_time)) / totalH) * 100;
    return { top: `${top}%`, height: `${height}%` };
  };

  return (
    <div>
      {/* Nav mobile */}
      <div className="flex items-center justify-between mb-3 lg:hidden">
        <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setMobileDay(d => Math.max(0, d - 1))} disabled={mobileDay === 0}>
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm">{DAYS[mobileDay]}</span>
          {mobileDay === todayIdx && <span className="badge badge-primary badge-xs">Aujourd'hui</span>}
        </div>
        <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setMobileDay(d => Math.min(DAYS.length - 1, d + 1))} disabled={mobileDay === DAYS.length - 1}>
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid mb-1" style={{ gridTemplateColumns: '64px repeat(6, 1fr)' }}>
            <div />
            {DAYS.map((day, i) => (
              <div key={day} className={`relative text-center py-2 text-xs font-bold rounded-lg mx-0.5 ${
                i === todayIdx ? 'bg-primary text-primary-content'
                : i === mobileDay ? 'bg-base-300 text-base-content'
                : 'bg-base-200/60 text-base-content/60'
              }`}>
                <span className="hidden lg:block">{day}</span>
                <span className="lg:hidden">{day.slice(0, 3)}</span>
              </div>
            ))}
          </div>

          <div className="grid relative" style={{ gridTemplateColumns: '64px repeat(6, 1fr)', height: '640px' }}>
            <div className="relative">
              {HOURS.map(h => (
                <div key={h} className="absolute w-full text-right pr-2 text-xs text-base-content/30 font-mono leading-none"
                  style={{ top: `${((timeToMinutes(h) - minH) / totalH) * 100}%`, transform: 'translateY(-50%)' }}>
                  {h}
                </div>
              ))}
            </div>

            {HOURS.map(h => (
              <div key={h} className="absolute left-16 right-0 border-t border-base-200/70 pointer-events-none"
                style={{ top: `${((timeToMinutes(h) - minH) / totalH) * 100}%` }} />
            ))}

            {(() => {
              const now = new Date();
              const nowMin = now.getHours() * 60 + now.getMinutes();
              const pct = ((nowMin - minH) / totalH) * 100;
              if (pct < 0 || pct > 100) return null;
              return (
                <div className="absolute left-16 right-0 z-20 pointer-events-none" style={{ top: `${pct}%` }}>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-error shrink-0 -ml-1" />
                    <div className="flex-1 border-t-2 border-error/60 border-dashed" />
                  </div>
                </div>
              );
            })()}

            {DAYS.map((day, dayIdx) => (
              <div key={day} className={`relative mx-0.5 ${dayIdx === todayIdx ? 'bg-primary/3 rounded-lg' : ''}`}>
                {byDay[day]?.map(item => {
                  const color    = getColorBySubject(item.subject, colorMap);
                  const style    = getStyle(item);
                  const duration = timeToMinutes(item.end_time) - timeToMinutes(item.start_time);
                  return (
                    <div key={item.id}
                      className={`absolute inset-x-0 rounded-lg border ${color.bg} ${color.border} overflow-hidden group cursor-pointer hover:shadow-lg hover:z-10 transition-all duration-150`}
                      style={style}
                    >
                      <div className={`h-1 w-full ${color.dot}`} />
                      <div className="px-1.5 py-1">
                        <p className={`font-bold text-xs leading-tight ${color.text} truncate`}>{item.subject}</p>
                        {duration > 60 && (
                          <>
                            <p className="text-xs text-base-content/40 truncate">{item.start_time}–{item.end_time}</p>
                            {item.room && <p className="text-xs text-base-content/30 truncate">{item.room}</p>}
                            {item.teacher && <p className="text-xs text-base-content/30 truncate">{item.teacher.name}</p>}
                          </>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-base-100/90 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg">
                        <button onClick={() => onEdit(item)} className="btn btn-xs btn-info btn-circle">
                          <PencilSquareIcon className="h-3 w-3" />
                        </button>
                        <button onClick={() => onDelete(item)} className="btn btn-xs btn-error btn-circle">
                          <TrashIcon className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Vue Liste Admin ──────────────────────────────────────────────────────────
function AdminListView({ schedule, colorMap, onEdit, onDelete }) {
  const todayIdx = getToday();
  const byDay = useMemo(() => {
    const map = {};
    DAYS.forEach(d => { map[d] = []; });
    schedule.forEach(item => { if (map[item.day]) map[item.day].push(item); });
    Object.keys(map).forEach(d => {
      map[d].sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time));
    });
    return map;
  }, [schedule]);

  return (
    <div className="space-y-4">
      {DAYS.map((day, i) => byDay[day]?.length > 0 && (
        <div key={day}>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-center py-2 text-xs font-bold rounded-lg mx-0.5 ${
              i === todayIdx ? 'badge badge-primary text-primary-content' : 'badge badge-base-200/60 text-base-content/60'
            }`}>{day}</span>
            <span className="text-xs text-base-content/40">{byDay[day].length} cours</span>
            {i === todayIdx && <span className="top-0 right-0 block text-[10px] opacity-70 font-normal">Aujourd'hui</span>}
          </div>
          <div className="space-y-2">
            {byDay[day].map(item => {
              const color = getColorBySubject(item.subject, colorMap);
              return (
                <div key={item.id} className={`flex items-center gap-3 p-3 rounded-xl border ${color.bg} ${color.border} group hover:shadow-sm transition-shadow`}>
                  <div className={`w-1 self-stretch rounded-full ${color.dot} shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm ${color.text}`}>{item.subject}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                      <span className="flex items-center gap-1 text-xs text-base-content/50">
                        <ClockIcon className="h-3 w-3" />{item.start_time} – {item.end_time}
                      </span>
                      {item.teacher && (
                        <span className="flex items-center gap-1 text-xs text-base-content/50">
                          <UserIcon className="h-3 w-3" />{item.teacher.name}
                        </span>
                      )}
                      {item.room && (
                        <span className="flex items-center gap-1 text-xs text-base-content/50">
                          <MapPinIcon className="h-3 w-3" />{item.room}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-base-content/50">
                        <AcademicCapIcon className="h-3 w-3" />{item.classe?.name || '—'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button className="btn btn-ghost btn-xs btn-circle tooltip text-info" data-tip="Modifier" onClick={() => onEdit(item)}>
                      <PencilSquareIcon className="h-4 w-4" />
                    </button>
                    <button className="btn btn-ghost btn-xs btn-circle tooltip text-error" data-tip="Supprimer" onClick={() => onDelete(item)}>
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function AdminSchedule() {
  const [schedules,     setSchedules]     = useState([]);
  const [classes,       setClasses]       = useState([]);
  const [teachers,      setTeachers]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [filterClassId, setFilterClassId] = useState('');
  const [view,          setView]          = useState('grid');
  const [modalAdd,      setModalAdd]      = useState(false);
  const [modalEdit,     setModalEdit]     = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  // Chargement initial classes + teachers
  useEffect(() => {
    Promise.all([
      axiosClient.get('/classes'),
      axiosClient.get('/teachers'),
    ]).then(([classesRes, teachersRes]) => {
      setClasses(Array.isArray(classesRes.data) ? classesRes.data : []);
      setTeachers(Array.isArray(teachersRes.data) ? teachersRes.data : []);
      if (classesRes.data?.length > 0) {
        setFilterClassId(String(classesRes.data[0].id));
      }
    }).catch(() => toast.error('Erreur de chargement'));
  }, []);

  // Chargement emploi du temps par classe
  useEffect(() => {
    if (!filterClassId) { setLoading(false); return; }
    setLoading(true);
    axiosClient.get(`/schedules?class_id=${filterClassId}`)
      .then(({ data }) => setSchedules(Array.isArray(data) ? data : []))
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [filterClassId]);

  const colorMap = useMemo(() => {
    const subjects = [...new Set(schedules.map(s => s.subject))];
    const map = {};
    subjects.forEach((s, i) => {
      const item       = schedules.find(x => x.subject === s);
      const colorValue = item?.color;
      if (colorValue) {
        map[s] = SUBJECT_COLORS.find(c => c.value === colorValue) || SUBJECT_COLORS[i % SUBJECT_COLORS.length];
      } else {
        map[s] = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
      }
    });
    return map;
  }, [schedules]);

  const totalCours  = schedules.length;
  const totalHeures = schedules.reduce((acc, s) => acc + (timeToMinutes(s.end_time) - timeToMinutes(s.start_time)) / 60, 0);
  const selectedClass = classes.find(c => String(c.id) === filterClassId);

  const handleSave = async (form) => {
    try {
      if (form.id) {
        const { data } = await axiosClient.put(`/schedules/${form.id}`, form);
        setSchedules(prev => prev.map(s => s.id === form.id ? data.schedule : s));
        toast.success('Cours modifié !');
      } else {
        const { data } = await axiosClient.post('/schedules', form);
        setSchedules(prev => [...prev, data.schedule]);
        toast.success('Cours ajouté !');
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
      await axiosClient.delete(`/schedules/${id}`);
      setSchedules(prev => prev.filter(s => s.id !== id));
      toast.success('Cours supprimé !');
      setDeleteConfirm(null);
    } catch {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // ── Skeleton chargement initial (classes/teachers) ────────────────────────
  if (loading && classes.length === 0) return <AdminScheduleSkeleton />;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* ── Header ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <CalendarDaysIcon className="h-7 w-7 text-primary" />
            Emplois du temps
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">Gérez les horaires par classe</p>
        </div>
        <button onClick={() => setModalAdd(true)} className="btn btn-primary gap-2 shadow-lg" disabled={!filterClassId}>
          <PlusIcon className="h-5 w-5" />
          Ajouter un cours
        </button>
      </div>

      {/* ── Filtres ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="flex items-center gap-2 flex-1">
          <FunnelIcon className="h-4 w-4 text-base-content/40 shrink-0" />
          <select
            className="select select-bordered focus:select-primary"
            value={filterClassId}
            onChange={e => setFilterClassId(e.target.value)}
          >
            <option value="">Choisir une classe...</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} {c.level ? `— ${c.level}` : ''}</option>
            ))}
          </select>
        </div>
        <div className="join">
          <button className={`join-item btn btn-sm gap-1.5 ${view === 'grid' ? 'btn-primary' : 'btn-ghost border border-base-300'}`} onClick={() => setView('grid')}>
            <TableCellsIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Grille</span>
          </button>
          <button className={`join-item btn btn-sm gap-1.5 ${view === 'list' ? 'btn-primary' : 'btn-ghost border border-base-300'}`} onClick={() => setView('list')}>
            <ListBulletIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Liste</span>
          </button>
        </div>
      </div>

      {/* ── Stats ───────────────────────────────────── */}
      {filterClassId && (
        <div className="grid grid-cols-3 gap-3">
          <div className="card bg-base-100 shadow-sm border border-base-200">
            <div className="card-body p-4">
              <p className="text-xs text-base-content/40">Cours / semaine</p>
              <p className="text-3xl font-extrabold text-primary">{totalCours}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm border border-base-200">
            <div className="card-body p-4">
              <p className="text-xs text-base-content/40">Heures / semaine</p>
              <p className="text-3xl font-extrabold text-secondary">{totalHeures}h</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm border border-base-200">
            <div className="card-body p-4">
              <p className="text-xs text-base-content/40">Matières</p>
              <p className="text-3xl font-extrabold text-accent">{new Set(schedules.map(s => s.subject)).size}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Contenu ─────────────────────────────────── */}
      {!filterClassId ? (
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body items-center py-16">
            <CalendarDaysIcon className="h-14 w-14 text-base-content/20 mb-3" />
            <p className="font-semibold text-base-content/50">Sélectionnez une classe</p>
            <p className="text-sm text-base-content/30">pour voir son emploi du temps</p>
          </div>
        </div>
      ) : loading ? (
        /* Skeleton inline quand on change de classe */
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 lg:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-base-200">
              <div className="flex items-center gap-2">
                <Sk className="h-5 w-5 rounded" />
                <Sk className="h-5 w-24" />
              </div>
              <div className="flex gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Sk key={i} className="h-6 w-20 rounded-full" style={{ animationDelay: `${i * 50}ms` }} />
                ))}
              </div>
            </div>
            {view === 'grid' ? <ScheduleGridSkeleton /> : <ScheduleListSkeleton />}
          </div>
        </div>
      ) : (
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 lg:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-base-200">
              <div className="flex items-center gap-2">
                <AcademicCapIcon className="h-5 w-5 text-primary" />
                <span className="font-bold">{selectedClass?.name}</span>
                {selectedClass?.level && <span className="badge badge-ghost badge-sm">{selectedClass.level}</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(colorMap).map(([subject, color]) => (
                  <div key={subject} className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color.bg} ${color.text} border ${color.border}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
                    {subject}
                  </div>
                ))}
              </div>
            </div>

            {schedules.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-base-content/30">
                <CalendarDaysIcon className="h-12 w-12 mb-3 opacity-40" />
                <p className="font-semibold">Aucun cours programmé</p>
                <button onClick={() => setModalAdd(true)} className="btn btn-primary btn-sm mt-3 gap-2">
                  <PlusIcon className="h-4 w-4" /> Ajouter le premier cours
                </button>
              </div>
            ) : view === 'grid' ? (
              <AdminGridView schedule={schedules} colorMap={colorMap} onEdit={s => setModalEdit(s)} onDelete={s => setDeleteConfirm(s)} />
            ) : (
              <AdminListView schedule={schedules} colorMap={colorMap} onEdit={s => setModalEdit(s)} onDelete={s => setDeleteConfirm(s)} />
            )}
          </div>
        </div>
      )}

      {/* ── Modals ──────────────────────────────────── */}
      {modalAdd && (
        <ScheduleModal onClose={() => setModalAdd(false)} onSave={handleSave} classes={classes} teachers={teachers} />
      )}
      {modalEdit && (
        <ScheduleModal schedule={modalEdit} onClose={() => setModalEdit(null)} onSave={handleSave} classes={classes} teachers={teachers} />
      )}

      {deleteConfirm && (
        <dialog open className="modal modal-open">
          <div className="modal-box max-w-sm">
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="p-3 bg-error/10 rounded-full">
                <TrashIcon className="h-8 w-8 text-error" />
              </div>
              <h3 className="font-bold text-lg">Supprimer ce cours ?</h3>
              <p className="text-base-content/60 text-sm">
                <strong>{deleteConfirm.subject}</strong> — {deleteConfirm.day} {deleteConfirm.start_time}–{deleteConfirm.end_time}
              </p>
            </div>
            <div className="modal-action justify-center gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-ghost" disabled={deleting}>Annuler</button>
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