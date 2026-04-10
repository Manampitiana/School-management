import { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { useSettings } from '../../contexts/SettingsContext';
import { useBulletin, printBulletin } from '../../hooks/useBulletin';
import BulletinPDF from '../../components/BulletinPDF';
import {
  DocumentTextIcon, PrinterIcon, ChevronDownIcon,
  AcademicCapIcon, TrophyIcon, ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const TERMS = [
  { value: 'T1', label: '1er Trimestre' },
  { value: 'T2', label: '2ème Trimestre' },
  { value: 'T3', label: '3ème Trimestre' },
];

const APPREC_COLOR = {
  'Excellent': 'text-success bg-success/10 border-success/30',
  'Très bien': 'text-info bg-info/10 border-info/30',
  'Bien': 'text-primary bg-primary/10 border-primary/30',
  'Assez bien': 'text-secondary bg-secondary/10 border-secondary/30',
  'Passable': 'text-warning bg-warning/10 border-warning/30',
  'Insuffisant': 'text-error bg-error/10 border-error/30',
};

function avgColor(avg, passing = 10, max = 20) {
  if (!avg) return 'text-base-content/30';
  const pct = (avg / max) * 100;
  if (pct >= 80) return 'text-success'; if (pct >= 70) return 'text-info';
  if (avg >= passing) return 'text-warning'; return 'text-error';
}

export default function ParentBulletin() {
  const { currentUser } = useStateContext();
  const { settings } = useSettings();
  const [term, setTerm] = useState('T1');
  const [childId, setChildId] = useState(null);
  const { bulletin, loading, fetchBulletin } = useBulletin();

  const passing = parseFloat(settings.passing_score || 10);
  const maxScore = parseFloat(settings.default_max_score || 20);
  const children = currentUser?.children ?? [];

  useEffect(() => {
    if (children.length > 0 && !childId) setChildId(children[0].id);
  }, [children]);

  useEffect(() => {
    if (childId) fetchBulletin(childId, term);
  }, [childId, term]);

  const selectedChild = children.find(c => c.id === childId);

  return (
    <div className="px-10 py-8 space-y-5">

      <PageTitle title={"Bulletins de mes enfants"} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <DocumentTextIcon className="h-6 w-6 text-primary" />
            Bulletins de mes enfants
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">{settings.academic_year}</p>
        </div>
        <button onClick={printBulletin} disabled={loading || !bulletin?.has_grades}
          className="btn btn-primary gap-2">
          <PrinterIcon className="h-4 w-4" /> Imprimer PDF
        </button>
      </div>

      {children.length === 0 ? (
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body flex flex-col items-center py-16 text-base-content/30">
            <AcademicCapIcon className="h-12 w-12 mb-3 opacity-30" />
            <p className="font-bold">Aucun enfant associé à votre compte</p>
          </div>
        </div>
      ) : (
        <>
          {/* Sélecteurs */}
          <div className="flex flex-wrap gap-3 items-center">
            {/* Enfant */}
            {children.length > 1 && (
              <div className="flex gap-2">
                {children.map(c => (
                  <button key={c.id} onClick={() => setChildId(c.id)}
                    className={`btn btn-sm rounded-xl gap-2 ${childId === c.id ? 'btn-primary' : 'btn-outline'}`}>
                    <AcademicCapIcon className="h-3.5 w-3.5" />
                    {c.name.split(' ')[0]}
                    <span className="badge badge-xs">{c.classe?.name}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Trimestre */}
            <div className="flex gap-1 p-1 bg-base-200 rounded-xl">
              {TERMS.map(t => (
                <button key={t.value} onClick={() => setTerm(t.value)}
                  className={`btn btn-xs rounded-lg ${term === t.value ? 'btn-primary' : 'btn-ghost'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Info enfant sélectionné */}
          {selectedChild && (
            <div className="card bg-primary/5 border border-primary/20 shadow-sm">
              <div className="card-body p-4 flex flex-row items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary font-extrabold text-lg flex items-center justify-center shrink-0 overflow-hidden">
                  {selectedChild.avatar ? (
                    <img
                      src={`http://localhost:8000/storage/${selectedChild.avatar}`}
                      alt={selectedChild.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    selectedChild.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="font-bold">{selectedChild.name}</p>
                  <p className="text-sm text-base-content/50">
                    {selectedChild.classe?.name || 'Sans classe'} · <span className="font-mono">{selectedChild.matricule || '—'}</span>
                  </p>
                </div>
                {bulletin?.has_grades && bulletin.general_avg && (
                  <div className="ml-auto text-right">
                    <p className={`text-2xl font-extrabold ${avgColor(bulletin.general_avg, passing, maxScore)}`}>
                      {bulletin.general_avg.toFixed(2)}
                    </p>
                    <p className="text-xs text-base-content/40">Moyenne générale</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : !bulletin?.has_grades ? (
            <div className="card bg-base-100 shadow border border-base-200">
              <div className="card-body flex flex-col items-center py-16 text-base-content/30">
                <DocumentTextIcon className="h-12 w-12 mb-3 opacity-30" />
                <p className="font-bold">Aucune note pour ce trimestre</p>
              </div>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Moyenne', value: `${bulletin.general_avg?.toFixed(2)}/${maxScore}`, icon: ArrowTrendingUpIcon, color: 'bg-primary/10 text-primary' },
                  { label: 'Rang', value: bulletin.rank ? `${bulletin.rank}/${bulletin.class_size}` : '—', icon: TrophyIcon, color: 'bg-warning/10 text-warning' },
                  { label: 'Appréciation', value: bulletin.appreciation ?? '—', icon: AcademicCapIcon, color: 'bg-success/10 text-success' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="card bg-base-100 shadow border border-base-200">
                    <div className="card-body p-4">
                      <div className={`p-2 rounded-xl w-fit ${color}`}><Icon className="h-4 w-4" /></div>
                      <p className="font-extrabold mt-2">{value}</p>
                      <p className="text-xs text-base-content/50">{label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Matières */}
              <div className="card bg-base-100 shadow border border-base-200">
                <div className="card-body p-0">
                  <div className="px-5 py-4 border-b border-base-200">
                    <h2 className="font-bold">Résultats par matière</h2>
                  </div>
                  <div className="divide-y divide-base-200">
                    {bulletin.subjects.map(s => (
                      <div key={s.subject} className="px-5 py-3.5 flex items-center gap-3 hover:bg-base-200/30">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{s.subject}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-1.5 bg-base-200 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${avgColor(s.avg, passing, maxScore).replace('text-', 'bg-')}`}
                                style={{ width: `${(s.avg / maxScore) * 100}%` }} />
                            </div>
                            <span className="text-xs text-base-content/40">{s.grades_count} éval.</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`badge badge-xs border ${APPREC_COLOR[s.appreciation] ?? 'badge-ghost'}`}>
                            {s.appreciation}
                          </span>
                          <span className={`font-extrabold text-lg min-w-[50px] text-right ${avgColor(s.avg, passing, maxScore)}`}>
                            {s.avg?.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bulletin PDF caché */}
              <div className="hidden">
                <BulletinPDF bulletin={bulletin} settings={settings} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}