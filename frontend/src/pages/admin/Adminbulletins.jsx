import { useState, useEffect, useRef, useCallback } from 'react';
import axiosClient from '../../services/axios';

const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL ?? 'http://localhost:5173';
import { useSettings } from '../../contexts/SettingsContext';
import { useBulletin, printBulletin } from '../../hooks/useBulletin';
import BulletinPDF from '../../components/BulletinPDF';
import toast from 'react-hot-toast';
import {
  DocumentTextIcon, MagnifyingGlassIcon,
  PrinterIcon, EyeIcon, ArrowTrendingUpIcon,
  AcademicCapIcon, TrophyIcon, XMarkIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

const TERMS = [
  { value:'T1', label:'1er Trimestre' },
  { value:'T2', label:'2ème Trimestre' },
  { value:'T3', label:'3ème Trimestre' },
];

const APPRECIATION_BADGE = {
  'Excellent':   'bg-success/15 text-success border-success/30',
  'Très bien':   'bg-info/15 text-info border-info/30',
  'Bien':        'bg-primary/15 text-primary border-primary/30',
  'Assez bien':  'bg-secondary/15 text-secondary border-secondary/30',
  'Passable':    'bg-warning/15 text-warning border-warning/30',
  'Insuffisant': 'bg-error/15 text-error border-error/30',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function Avatar({ name='', avatarPath, size='w-9 h-9' }) {
  const [err, setErr] = useState(false);
  const url = avatarPath && !err ? `${BASE_URL}/storage/${avatarPath}` : null;
  const colors = ['bg-primary','bg-secondary','bg-accent','bg-success','bg-info'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return (
    <div className={`${size} rounded-xl overflow-hidden flex items-center justify-center font-bold text-xs text-white shrink-0 ${bg}`}>
      {url
        ? <img src={url} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
        : <span>{name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}</span>}
    </div>
  );
}

function AvgChip({ avg, passing=10, max=20 }) {
  if (avg == null) return <span className="text-base-content/30 text-sm">—</span>;
  const pct = (avg/max)*100;
  const cls = pct>=80 ? 'text-success bg-success/10'
            : pct>=70 ? 'text-info bg-info/10'
            : avg>=passing ? 'text-warning bg-warning/10'
            : 'text-error bg-error/10';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-extrabold text-sm ${cls}`}>
      {Number(avg).toFixed(2)}
      <span className="text-xs font-normal opacity-60">/{max}</span>
    </span>
  );
}

// ── Modal bulletin avec bouton Signer ─────────────────────────────────────────
function BulletinModal({ studentId, term, settings, onClose, onSigned }) {
  const { bulletin, loading, fetchBulletin } = useBulletin();
  const [signing, setSigning] = useState(false);
  const pdfRef = useRef();

  useEffect(() => {
    fetchBulletin(studentId, term);
  }, [studentId, term]);

  const isSigned = bulletin?.signature?.is_validated ?? false;

  // ── Signer le bulletin ────────────────────────────────────────────────────
  const handleSign = async () => {
    if (!confirm('Valider et signer cryptographiquement ce bulletin ? Cette action certifie officiellement les résultats.')) return;
    setSigning(true);
    try {
      const { data } = await axiosClient.post(`/bulletin/${studentId}/${term}/sign`);
      toast.success('Bulletin signé et certifié avec succès !');
      // Reload bulletin pour afficher le cachet
      await fetchBulletin(studentId, term);
      // Notifie la liste pour mettre à jour l'icône
      if (onSigned) onSigned(studentId);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la signature');
    } finally {
      setSigning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl my-4">

        {/* ── Toolbar ───────────────────────────────────────────────── */}
        <div className="bg-base-100 rounded-2xl shadow-2xl border border-base-200 mb-3 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <DocumentTextIcon className="h-5 w-5 text-primary shrink-0" />
            <span className="font-bold truncate">
              Bulletin — {TERMS.find(t => t.value===term)?.label}
            </span>
            {bulletin?.student && (
              <span className="badge badge-primary badge-outline badge-sm ml-1 shrink-0">
                {bulletin.student.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">

            {/* ✅ Bouton Signer — admin only, misy grades */}
            {bulletin?.has_grades && (
              isSigned ? (
                // Déjà signé → affiche l'état
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-success/10 text-success border border-success/30 rounded-xl text-xs font-bold">
                  <ShieldCheckIcon className="h-4 w-4" />
                  Certifié
                  {bulletin.signature?.validated_at && (
                    <span className="font-normal opacity-70">· {bulletin.signature.validated_at}</span>
                  )}
                </div>
              ) : (
                // Pas encore signé → bouton signer
                <button
                  onClick={handleSign}
                  disabled={signing || loading}
                  className="btn btn-success btn-sm gap-1.5"
                >
                  {signing
                    ? <span className="loading loading-spinner loading-xs" />
                    : <ShieldCheckIcon className="h-4 w-4" />
                  }
                  {signing ? 'Signature...' : 'Signer & Certifier'}
                </button>
              )
            )}

            {/* Imprimer */}
            <button
              onClick={printBulletin}
              className="btn btn-primary btn-sm gap-1"
              disabled={loading || !bulletin?.has_grades}
            >
              <PrinterIcon className="h-4 w-4" /> PDF
            </button>

            {/* Fermer */}
            <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Info signature validée ─────────────────────────────────── */}
        {isSigned && bulletin.signature?.validated_by && (
          <div className="mb-3 flex items-center gap-2 px-4 py-2.5 bg-success/10 border border-success/20 rounded-xl text-success text-xs font-semibold">
            <ShieldCheckIcon className="h-4 w-4 shrink-0" />
            <span>
              Bulletin certifié par <strong>{bulletin.signature.validated_by}</strong>
              {bulletin.signature.validated_at && ` le ${bulletin.signature.validated_at}`}
            </span>
            {bulletin.signature?.hash && (
              <a
                href={`${FRONTEND_URL}/verify-bulletin/${bulletin.signature.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto underline opacity-70 hover:opacity-100 text-xs shrink-0"
              >
                Vérifier ↗
              </a>
            )}
          </div>
        )}

        {/* ── Bulletin content ───────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-2xl border border-base-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : !bulletin?.has_grades ? (
            <div className="flex flex-col items-center py-20 text-base-content/30">
              <DocumentTextIcon className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-semibold">Aucune note pour ce trimestre</p>
            </div>
          ) : (
            <div className="overflow-auto">
              <BulletinPDF ref={pdfRef} bulletin={bulletin} settings={settings} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function AdminBulletins() {
  const { settings } = useSettings();
  const passing  = parseFloat(settings.passing_score     || 10);
  const maxScore = parseFloat(settings.default_max_score || 20);
  // const yearLabel = activeYear?.name ?? settings.academic_year ?? '—';
  
  const [term,      setTerm]      = useState('T1');
  const [search,    setSearch]    = useState('');
  const [classId,   setClassId]   = useState('');
  const [classes,   setClasses]   = useState([]);
  const [students,  setStudents]  = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [sortField, setSortField] = useState('rank');
  const [modal,     setModal]     = useState(null);
  // Ampio state + fetch
  const [activeYear, setActiveYear] = useState(null);

  useEffect(() => {
      axiosClient.get('/academic-years/current/active')
          .then(({ data }) => setActiveYear(data))
          .catch(() => {});
  }, []);
  
  // Fetch classes
  useEffect(() => {
    axiosClient.get('/classes')
      .then(({ data }) => setClasses(data.data ?? data))
      .catch(() => {});
  }, []);

  // Fetch bulletins
  const fetchStudents = useCallback(() => {
    setLoading(true);
    axiosClient.get('/bulletins', { params: { term, class_id: classId || undefined } })
        .then(({ data }) => setStudents(data.students ?? []))
        .catch((error) => {
            // ← tsy manao toast raha 403 — ny interceptor no mikarakara azy
            if (error.response?.status !== 403) {
                toast.error('Erreur chargement bulletins');
            }
        })
        .finally(() => setLoading(false));
}, [term, classId]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  // ✅ Mise à jour is_signed dans la liste après signature
  const handleSigned = useCallback((studentId) => {
    setStudents(prev => prev.map(s =>
      s.student_id === studentId ? { ...s, is_signed: true } : s
    ));
  }, []);

  // Filter + sort
  const filtered = students
    .filter(s =>
      !search ||
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.matricule?.includes(search)
    )
    .sort((a, b) => {
      if (sortField === 'rank') return (a.rank ?? 999) - (b.rank ?? 999);
      if (sortField === 'avg')  return (b.general_avg ?? 0) - (a.general_avg ?? 0);
      if (sortField === 'name') return a.name?.localeCompare(b.name);
      return 0;
    });

  // Stats
  const avgs        = students.filter(s => s.general_avg != null).map(s => s.general_avg);
  const classAvg    = avgs.length ? (avgs.reduce((a,b) => a+b, 0) / avgs.length).toFixed(2) : '—';
  const bestAvg     = avgs.length ? Math.max(...avgs).toFixed(2) : '—';
  const successRate = avgs.length
    ? Math.round(avgs.filter(a => a >= passing).length / avgs.length * 100)
    : 0;

  // Nombre bulletins signés
  const signedCount = students.filter(s => s.is_signed).length;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <DocumentTextIcon className="h-6 w-6 text-primary" />
            Bulletins de Notes
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            Année scolaire <span className="font-semibold text-base-content/70">{activeYear?.name ?? settings.academic_year ?? '—'}</span>
            {' · '}Générés automatiquement depuis les notes
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Élèves avec notes', value: students.length,   icon: AcademicCapIcon,    color:'bg-primary/10 text-primary'   },
          { label:'Moyenne globale',   value: classAvg,          icon: ArrowTrendingUpIcon, color:'bg-info/10 text-info'         },
          { label:'Meilleure moyenne', value: bestAvg,           icon: TrophyIcon,          color:'bg-warning/10 text-warning'   },
          { label:'Bulletins certifiés', value: `${signedCount}/${students.length}`, icon: ShieldCheckIcon, color:'bg-success/10 text-success' },
        ].map(({ label, value, icon:Icon, color }) => (
          <div key={label} className="card bg-base-100 shadow border border-base-200">
            <div className="card-body p-4">
              <div className={`p-2 rounded-xl w-fit ${color}`}><Icon className="h-5 w-5" /></div>
              <p className="text-2xl font-extrabold mt-2">{value}</p>
              <p className="text-xs text-base-content/50">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card bg-base-100 shadow border border-base-200">
        <div className="card-body p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex gap-1 p-1 bg-base-200 rounded-xl">
              {TERMS.map(t => (
                <button key={t.value} onClick={() => setTerm(t.value)}
                  className={`btn btn-xs rounded-lg transition-all ${term===t.value ? 'btn-primary shadow-sm' : 'btn-ghost'}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <select className="select select-bordered select-sm w-44" value={classId} onChange={e => setClassId(e.target.value)}>
              <option value="">Toutes les classes</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="relative flex-1 min-w-48">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input type="text" placeholder="Rechercher un élève..." className="input input-bordered input-sm pl-9 w-full"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="select select-bordered select-sm" value={sortField} onChange={e => setSortField(e.target.value)}>
              <option value="rank">Trier par rang</option>
              <option value="avg">Trier par moyenne</option>
              <option value="name">Trier par nom</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-100 shadow border border-base-200">
        <div className="card-body p-0">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-base-200">
            <p className="font-bold text-sm">
              {filtered.length} élève{filtered.length > 1 ? 's' : ''}
              {classId && classes.find(c => c.id == classId) && (
                <span className="text-base-content/40 font-normal ml-2">
                  — {classes.find(c => c.id == classId)?.name}
                </span>
              )}
            </p>
            {signedCount > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-success font-semibold">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                {signedCount} certifié{signedCount > 1 ? 's' : ''}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-base-content/30">
              <DocumentTextIcon className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-semibold">Aucun bulletin disponible</p>
              <p className="text-sm mt-1">Les enseignants doivent d'abord saisir des notes</p>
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
                    <th className="text-center hidden sm:table-cell">Matières</th>
                    <th>Appréciation</th>
                    {/* ✅ Colonne statut signature */}
                    <th className="text-center">Statut</th>
                    <th className="text-right px-5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.student_id} className="hover:bg-base-200/40 transition-colors">
                      <td className="px-5">
                        <div className="w-8 h-8 rounded-xl bg-base-200 flex items-center justify-center font-extrabold text-sm">
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : s.rank ? `#${s.rank}` : '—'}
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
                        <span className="badge badge-outline badge-primary badge-sm">{s.class_name}</span>
                      </td>
                      <td className="text-center">
                        <AvgChip avg={s.general_avg} passing={passing} max={maxScore} />
                      </td>
                      <td className="text-center hidden sm:table-cell">
                        <span className="text-xs text-base-content/50">
                          {s.subjects_count != null ? `${s.subjects_count} mat.` : '—'}
                        </span>
                      </td>
                      <td>
                        {s.appreciation ? (
                          <span className={`badge badge-sm border font-semibold ${APPRECIATION_BADGE[s.appreciation] ?? 'badge-ghost'}`}>
                            {s.appreciation}
                          </span>
                        ) : (
                          <span className="text-xs text-base-content/30">—</span>
                        )}
                      </td>

                      {/* ✅ Colonne statut signature */}
                      <td className="text-center">
                        {s.is_signed ? (
                          <div className="flex items-center justify-center gap-1 text-success" title="Bulletin certifié">
                            <ShieldCheckIcon className="h-4 w-4" />
                            <span className="text-xs font-semibold hidden lg:inline">Certifié</span>
                          </div>
                        ) : (
                          <span className="text-xs text-base-content/25">—</span>
                        )}
                      </td>

                      <td className="text-right px-5">
                        <button
                          onClick={() => setModal({ studentId: s.student_id, term })}
                          className="btn btn-ghost btn-xs gap-1 hover:btn-primary hover:text-white"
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

      {/* Modal */}
      {modal && (
        <BulletinModal
          studentId={modal.studentId}
          term={modal.term}
          settings={settings}
          onClose={() => setModal(null)}
          onSigned={handleSigned}
        />
      )}
    </div>
  );
}