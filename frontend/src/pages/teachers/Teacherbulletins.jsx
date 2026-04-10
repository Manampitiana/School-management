import { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { useSettings } from '../../contexts/SettingsContext';
import { useBulletin, printBulletin } from '../../hooks/useBulletin';
import BulletinPDF from '../../components/BulletinPDF';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  DocumentTextIcon, MagnifyingGlassIcon, EyeIcon,
  PrinterIcon, XMarkIcon, CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

const TERMS = [
  { value:'T1', label:'1er Trimestre' },
  { value:'T2', label:'2ème Trimestre' },
  { value:'T3', label:'3ème Trimestre' },
];

const APPREC = {
  'Excellent':  'bg-success/15 text-success border-success/30',
  'Très bien':  'bg-info/15 text-info border-info/30',
  'Bien':       'bg-primary/15 text-primary border-primary/30',
  'Assez bien': 'bg-secondary/15 text-secondary border-secondary/30',
  'Passable':   'bg-warning/15 text-warning border-warning/30',
  'Insuffisant':'bg-error/15 text-error border-error/30',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function Avatar({ name = '', avatarPath }) {
  const [err, setErr] = useState(false);
  const url = avatarPath && !err ? `${BASE_URL}/storage/${avatarPath}` : null;
  const colors = ['bg-primary','bg-secondary','bg-accent','bg-success','bg-info'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return (
    <div className={`w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center font-bold text-xs text-white shrink-0 ${bg}`}>
      {url
        ? <img src={url} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
        : <span>{name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}</span>
      }
    </div>
  );
}

// ── Modal bulletin ─────────────────────────────────────────────────────────────
function BulletinModal({ studentId, term, settings, onClose }) {
  const { bulletin, loading, fetchBulletin } = useBulletin();

  useEffect(() => {
    fetchBulletin(studentId, term);
  }, [studentId, term]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl my-4">
        <div className="bg-base-100 rounded-2xl shadow-2xl border border-base-200 mb-3 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DocumentTextIcon className="h-5 w-5 text-primary" />
            <span className="font-bold">Bulletin — {TERMS.find(t => t.value === term)?.label}</span>
            {bulletin?.student && (
              <span className="badge badge-secondary badge-outline badge-sm ml-1">
                {bulletin.student.name}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={printBulletin}
              className="btn btn-primary btn-sm gap-1"
              disabled={loading || !bulletin?.has_grades}
            >
              <PrinterIcon className="h-4 w-4" /> PDF
            </button>
            <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl border overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : !bulletin?.has_grades ? (
            <div className="flex flex-col items-center py-20 text-base-content/30">
              <DocumentTextIcon className="h-12 w-12 mb-3 opacity-40" />
              <p>Aucune note pour ce trimestre</p>
            </div>
          ) : (
            <div className="overflow-auto">
              <BulletinPDF bulletin={bulletin} settings={settings} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function TeacherBulletins() {
  const { currentUser } = useStateContext();
  const { settings }    = useSettings();

  const maxScore = parseFloat(settings.default_max_score || 20);

  const [term,        setTerm]        = useState('T1');
  const [search,      setSearch]      = useState('');
  const [students,    setStudents]    = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [modal,       setModal]       = useState(null);
  // ✅ Active academic year avy amin'ny API
  const [activeYear,  setActiveYear]  = useState(null);
  const [yearLoading, setYearLoading] = useState(true);

  // ── Fetch active year ──────────────────────────────────────────────────────
  useEffect(() => {
    axiosClient.get('/academic-years/current/active')
      .then(({ data }) => setActiveYear(data))
      .catch(() => {
        // Fallback: ampiasaina ny settings.academic_year
        setActiveYear({ name: settings.academic_year || '2025-2026' });
      })
      .finally(() => setYearLoading(false));
  }, []);

  // ── Fetch bulletins ────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    axiosClient.get('/bulletins', { params: { term } })
      .then(({ data }) => setStudents(data.students ?? []))
      .catch(() => toast.error('Erreur chargement bulletins'))
      .finally(() => setLoading(false));
  }, [term]);

  const filtered = students.filter(s =>
    !search || s.name?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Affichage année active ─────────────────────────────────────────────────
  const yearLabel = activeYear?.name ?? settings.academic_year ?? '—';

  return (
    <div className="px-10 py-8 space-y-5">
      <PageTitle title="Bulletins de mes élèves" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <DocumentTextIcon className="h-6 w-6 text-secondary" />
            Bulletins de mes élèves
          </h1>
          {/* ✅ Mampiseho année active avy amin'ny API */}
          <div className="flex items-center gap-1.5 mt-0.5">
            <CalendarDaysIcon className="h-3.5 w-3.5 text-base-content/40" />
            {yearLoading ? (
              <span className="loading loading-xs loading-dots" />
            ) : (
              <span className="text-base-content/50 text-sm font-semibold">
                Année scolaire {yearLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-1 p-1 bg-base-200 rounded-xl">
          {TERMS.map(t => (
            <button
              key={t.value}
              onClick={() => setTerm(t.value)}
              className={`btn btn-xs rounded-lg ${term === t.value ? 'btn-secondary' : 'btn-ghost'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
          <input
            type="text"
            placeholder="Rechercher un élève..."
            className="input input-bordered input-sm pl-9 w-full"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-100 shadow border border-base-200">
        <div className="card-body p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-secondary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-base-content/30">
              <DocumentTextIcon className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-semibold">Aucun bulletin disponible</p>
              <p className="text-sm mt-1 text-base-content/25">
                Saisissez des notes pour que les bulletins apparaissent
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="text-xs text-base-content/40 uppercase tracking-wider">
                    <th className="px-5">Rang</th>
                    <th>Élève</th>
                    <th>Classe</th>
                    <th className="text-center">Moy. Générale</th>
                    <th>Appréciation</th>
                    <th className="text-right px-5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.student_id} className="hover:bg-base-200/40 transition-colors">
                      <td className="px-5">
                        <div className="w-8 h-8 rounded-xl bg-base-200 flex items-center justify-center font-bold text-sm">
                          {['🥇', '🥈', '🥉'][i] ?? (s.rank ? `#${s.rank}` : '—')}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={s.name} avatarPath={s.avatar} />
                          <div>
                            <p className="font-semibold text-sm">{s.name}</p>
                            <p className="text-xs text-base-content/40 font-mono">{s.matricule}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-outline badge-secondary badge-sm">
                          {s.class_name}
                        </span>
                      </td>
                      <td className="text-center">
                        {s.general_avg != null ? (
                          <span className="font-extrabold text-sm">
                            {Number(s.general_avg).toFixed(2)}
                            <span className="text-xs font-normal opacity-50">/{maxScore}</span>
                          </span>
                        ) : (
                          <span className="text-base-content/30">—</span>
                        )}
                      </td>
                      <td>
                        {s.appreciation ? (
                          <span className={`badge badge-sm border ${APPREC[s.appreciation] ?? 'badge-ghost'}`}>
                            {s.appreciation}
                          </span>
                        ) : (
                          <span className="text-xs text-base-content/30">—</span>
                        )}
                      </td>
                      <td className="text-right px-5">
                        <button
                          onClick={() => setModal({ studentId: s.student_id, term })}
                          className="btn btn-ghost btn-xs gap-1 hover:btn-secondary hover:text-white"
                        >
                          <EyeIcon className="h-3.5 w-3.5" /> Voir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <BulletinModal
          studentId={modal.studentId}
          term={modal.term}
          settings={settings}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}