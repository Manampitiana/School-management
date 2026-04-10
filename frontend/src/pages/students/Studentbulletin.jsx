import { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { useSettings } from '../../contexts/SettingsContext';
import { useBulletin, printBulletin } from '../../hooks/useBulletin';
import BulletinPDF from '../../components/BulletinPDF';
import {
  DocumentTextIcon, PrinterIcon, AcademicCapIcon,
  TrophyIcon, ArrowTrendingUpIcon, ChartBarIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const TERMS = [
  { value: 'T1', label: '1er Trimestre', short: 'T1' },
  { value: 'T2', label: '2ème Trimestre', short: 'T2' },
  { value: 'T3', label: '3ème Trimestre', short: 'T3' },
];

const APPRECIATION_COLOR = {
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

function avgBarColor(avg, passing = 10, max = 20) {
  if (!avg) return 'bg-base-200'; const pct = (avg / max) * 100;
  if (pct >= 80) return 'bg-success'; if (pct >= 70) return 'bg-info';
  if (avg >= passing) return 'bg-warning'; return 'bg-error';
}

export default function StudentBulletin() {
  const { currentUser } = useStateContext();
  const { settings } = useSettings();
  const [term, setTerm] = useState('T1');
  const [showPDF, setShowPDF] = useState(false);
  const { bulletin, loading, fetchBulletin } = useBulletin();

  const passing = parseFloat(settings.passing_score || 10);
  const maxScore = parseFloat(settings.default_max_score || 20);

  useEffect(() => {
    if (currentUser?.id) fetchBulletin(currentUser.id, term);
  }, [currentUser?.id, term]);

  return (
    <div className="px-10 py-8 space-y-5">
      <PageTitle title={"Mon Bulletin"} />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <DocumentTextIcon className="h-6 w-6 text-primary" />
            Mon Bulletin
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
          {/* {console.log(currentUser?.classe?.academic_year?.name)
          } */}
            {currentUser?.classe?.academic_year?.name
              ?? `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}
            {' · '}
            {currentUser?.classe?.name ?? ''}
          </p>
        </div>
        <button
          onClick={printBulletin}
          disabled={loading || !bulletin?.has_grades}
          className="btn btn-primary gap-2"
        >
          <PrinterIcon className="h-4 w-4" /> Imprimer / Télécharger PDF
        </button>
      </div>

      {/* Sélection trimestre */}
      <div className="flex gap-2 p-1 bg-base-200 rounded-2xl w-fit">
        {TERMS.map(t => (
          <button key={t.value} onClick={() => setTerm(t.value)}
            className={`btn rounded-xl transition-all ${term === t.value ? 'btn-primary shadow' : 'btn-ghost'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : !bulletin?.has_grades ? (
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body flex flex-col items-center py-16 text-base-content/30">
            <DocumentTextIcon className="h-14 w-14 mb-3 opacity-30" />
            <p className="font-bold text-lg">Aucune note pour ce trimestre</p>
            <p className="text-sm mt-1">Les enseignants n'ont pas encore saisi vos notes</p>
          </div>
        </div>
      ) : (
        <>
          {/* Résumé rapide */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Moyenne générale', value: bulletin.general_avg?.toFixed(2), sub: `/${maxScore}`, icon: ChartBarIcon, color: 'bg-primary/10 text-primary' },
              { label: 'Rang', value: bulletin.rank ? `${bulletin.rank}/${bulletin.class_size}` : '—', sub: '', icon: TrophyIcon, color: 'bg-warning/10 text-warning' },
              { label: 'Moy. classe', value: bulletin.class_avg?.toFixed(2) ?? '—', sub: bulletin.class_avg ? `/${maxScore}` : '', icon: ArrowTrendingUpIcon, color: 'bg-info/10 text-info' },
              { label: 'Appréciation', value: bulletin.appreciation ?? '—', sub: '', icon: AcademicCapIcon, color: 'bg-success/10 text-success' },
            ].map(({ label, value, sub, icon: Icon, color }) => (
              <div key={label} className="card bg-base-100 shadow border border-base-200">
                <div className="card-body p-4">
                  <div className={`p-2 rounded-xl w-fit ${color}`}><Icon className="h-4 w-4" /></div>
                  <p className="text-xl font-extrabold mt-2">{value}<span className="text-xs font-normal opacity-50 ml-0.5">{sub}</span></p>
                  <p className="text-xs text-base-content/50">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Détail matières */}
          <div className="card bg-base-100 shadow border border-base-200">
            <div className="card-body p-0">
              <div className="px-5 py-4 border-b border-base-200">
                <h2 className="font-bold">Détail par matière</h2>
              </div>
              <div className="divide-y divide-base-200">
                {bulletin.subjects.map(s => (
                  <div key={s.subject} className="px-5 py-4 hover:bg-base-200/30 transition-colors">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <p className="font-bold text-sm">{s.subject}</p>
                          <span className={`badge badge-xs border font-semibold ${APPRECIATION_COLOR[s.appreciation] ?? 'badge-ghost'}`}>
                            {s.appreciation}
                          </span>
                        </div>
                        {/* Progress bar */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-base-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${avgBarColor(s.avg, passing, maxScore)}`}
                              style={{ width: `${(s.avg / maxScore) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-base-content/40 whitespace-nowrap">{s.grades_count} éval.</span>
                        </div>
                      </div>
                      <div className={`text-2xl font-extrabold min-w-[60px] text-right ${avgColor(s.avg, passing, maxScore)}`}>
                        {s.avg?.toFixed(2)}
                        <span className="text-xs font-normal opacity-50 ml-0.5">/{maxScore}</span>
                      </div>
                    </div>

                    {/* Détail évaluations */}
                    {s.evaluations?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {s.evaluations.map(ev => (
                          <div key={ev.id} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-base-200/60 rounded-lg text-xs">
                            <span className="font-semibold text-base-content/70">{ev.title}</span>
                            <span className="text-base-content/40">·</span>
                            <span className={`font-bold ${avgColor(ev.score * (maxScore / ev.max_score), passing, maxScore)}`}>
                              {ev.score}/{ev.max_score}
                            </span>
                            <span className="text-base-content/30">coef.{ev.coefficient}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bulletin PDF preview (caché mais printable) */}
          <div className="hidden">
            <BulletinPDF bulletin={bulletin} settings={settings} />
          </div>
        </>
      )}
    </div>
  );
}