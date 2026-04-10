import { useState, useEffect, useCallback, useRef } from 'react';
import axiosClient from '../../services/axios';
import { useSettings } from '../../contexts/SettingsContext';
import RecuPDF, { printRecu } from '../../components/RecuPDF';
import toast from 'react-hot-toast';
import {
  BanknotesIcon, MagnifyingGlassIcon, DocumentTextIcon,
  PrinterIcon, FunnelIcon, XMarkIcon, CheckCircleIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

const FORMAT_AR = (n) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' Ar' : '—';

const METHOD_LABEL = {
  cash: 'Espèces', momo: 'Mobile Money',
  bank: 'Virement', cheque: 'Chèque', autre: 'Autre',
};

// ✅ TYPE_OPTS — corrigé (array, pas object vide)
const TYPE_OPTS = [
  { value: 'scolarite', label: 'Frais de scolarité' },
  { value: 'mensuel', label: 'Écolage mensuel' },
  { value: 'inscription', label: "Frais d'inscription" },
  { value: 'cantine', label: 'Cantine' },
  { value: 'transport', label: 'Transport' },
  { value: 'tenue', label: 'Tenue scolaire' },
  { value: 'autre', label: 'Autre' },
];

const TYPE_BADGE = {
  scolarite: 'badge-primary',
  mensuel: 'badge-success',
  inscription: 'badge-secondary',
  cantine: 'badge-accent',
  transport: 'badge-info',
  tenue: 'badge-warning',
  autre: 'badge-ghost',
};

const METHOD_BADGE = {
  cash: 'badge-neutral', momo: 'badge-info',
  bank: 'badge-primary', cheque: 'badge-secondary', autre: 'badge-ghost',
};

const STATUS_BADGE = {
  paid: 'badge-success',
  partial: 'badge-warning',
  pending: 'badge-ghost',
  cancelled: 'badge-neutral',
};

// ── Modal Reçu ────────────────────────────────────────────────────────────────
function RecuModal({ paymentId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const recuRef = useRef();

  useEffect(() => {
    axiosClient.get(`/payments/${paymentId}/recu`)
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Erreur chargement reçu'))
      .finally(() => setLoading(false));
  }, [paymentId]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl my-4">
        <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 mb-3 px-4 py-3
          flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <DocumentTextIcon className="h-5 w-5 text-primary" />
            <span className="font-bold">Reçu de paiement</span>
            {data?.payment?.reference && (
              <span className="badge badge-primary badge-outline badge-sm">
                {data.payment.reference}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={printRecu} disabled={loading || !data}
              className="btn btn-primary btn-sm gap-1">
              <PrinterIcon className="h-4 w-4" /> Imprimer
            </button>
            <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-xl border border-base-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : (
            <div className="overflow-auto p-4">
              <RecuPDF ref={recuRef} data={data} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function AdminPayments() {
  const { settings } = useSettings();

  const [payments, setPayments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState(''); // ✅ nouveau
  const [recuModal, setRecuModal] = useState(null);
  const [exporting, setExporting] = useState(false);
    // Ampio state + fetch
  const [activeYear, setActiveYear] = useState(null);

  useEffect(() => {
      axiosClient.get('/academic-years/current/active')
          .then(({ data }) => setActiveYear(data))
          .catch(() => {});
  }, []);

  const fetchPayments = useCallback(() => {
    setLoading(true);
    axiosClient.get('/payments', {
      params: {
        page,
        method: filterMethod || undefined,
        status: filterStatus || undefined,
        // ✅ envoyé au backend si filtre type actif
        fee_type: filterType || undefined,
      },
    })
      .then(({ data }) => {
        setPayments(data.data ?? data);
        setMeta(data.meta ?? null);
      })
      .catch(() => toast.error('Erreur chargement paiements'))
      .finally(() => setLoading(false));
  }, [page, filterMethod, filterStatus, filterType]); // ✅ filterType dans deps

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  // Reset page quand filtre change
  const handleFilterType = (val) => { setFilterType(val); setPage(1); };

  // Filtre search côté client
  const filtered = payments.filter(p => {
    if (!search) return true;
    return (
      p.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.student?.matricule?.includes(search) ||
      p.reference?.includes(search)
    );
  });

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      // AxiosClient mamerina blob
      const response = await axiosClient.get('/payments/export', {
        params: {
          method: filterMethod || undefined,
          status: filterStatus || undefined,
          fee_type: filterType || undefined,
        },
        responseType: 'blob', // ✅ important — raha tsy blob dia tsy miasa download
      });

      // Crée un lien temporaire pour déclencher le téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.setAttribute('download', `paiements_${date}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`${filtered.length} paiement(s) exporté(s)`);
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Erreur lors de l\'export CSV');
    } finally {
      setExporting(false);
    }
  };

  const totalFiltered = filtered.reduce((s, p) => s + (p.amount ?? 0), 0);
  const hasActiveFilter = filterMethod || filterStatus || filterType;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BanknotesIcon className="h-6 w-6 text-primary" />
            Historique des Paiements
          </h1>
          <p className="text-sm text-base-content/40 mt-0.5">
            Année scolaire {activeYear?.name ?? settings.academic_year ?? '—'}
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          disabled={exporting || filtered.length === 0}
          className="btn btn-outline btn-sm gap-1"
        >
          {exporting
            ? <span className="loading loading-spinner loading-xs" />
            : <ArrowDownTrayIcon className="h-4 w-4" />
          }
          {exporting ? 'Export...' : `Exporter CSV (${filtered.length})`}
        </button>
      </div>

      {/* Filtres */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-3 space-y-2">
          <div className="flex flex-wrap gap-2 items-center">

            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input type="text" placeholder="Nom, matricule, référence..."
                className="input input-bordered input-sm pl-9 w-full"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {/* ✅ Filtre type */}
            <select className="select select-bordered select-sm"
              value={filterType}
              onChange={e => handleFilterType(e.target.value)}>
              <option value="">Tous les types</option>
              {TYPE_OPTS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {/* Méthode */}
            <select className="select select-bordered select-sm"
              value={filterMethod}
              onChange={e => { setFilterMethod(e.target.value); setPage(1); }}>
              <option value="">Toutes méthodes</option>
              {Object.entries(METHOD_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>

            {/* Statut */}
            <select className="select select-bordered select-sm"
              value={filterStatus}
              onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
              <option value="">Tous statuts</option>
              <option value="paid">Payé</option>
              <option value="partial">Partiel</option>
              <option value="pending">En attente</option>
              <option value="cancelled">Annulé</option>
            </select>

            {/* Reset */}
            {hasActiveFilter && (
              <button className="btn btn-ghost btn-sm gap-1"
                onClick={() => {
                  setFilterMethod('');
                  setFilterStatus('');
                  setFilterType('');
                  setPage(1);
                }}>
                <XMarkIcon className="h-3.5 w-3.5" /> Réinitialiser
              </button>
            )}

            <div className="ml-auto text-sm text-base-content/40">
              <span className="font-bold text-base-content">{FORMAT_AR(totalFiltered)}</span>
              {' '}· {filtered.length} paiement{filtered.length > 1 ? 's' : ''}
            </div>
          </div>

          {/* ✅ Badges filtres actifs */}
          {hasActiveFilter && (
            <div className="flex flex-wrap gap-1.5">
              {filterType && (
                <span className={`badge ${TYPE_BADGE[filterType] ?? 'badge-ghost'} badge-sm gap-1`}>
                  {TYPE_OPTS.find(t => t.value === filterType)?.label}
                  <button onClick={() => handleFilterType('')} className="hover:opacity-70">
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
              )}
              {filterMethod && (
                <span className={`badge ${METHOD_BADGE[filterMethod]} badge-sm gap-1`}>
                  {METHOD_LABEL[filterMethod]}
                  <button onClick={() => setFilterMethod('')} className="hover:opacity-70">
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
              )}
              {filterStatus && (
                <span className={`badge ${STATUS_BADGE[filterStatus]} badge-sm gap-1`}>
                  {filterStatus === 'paid' ? 'Payé' :
                    filterStatus === 'partial' ? 'Partiel' :
                      filterStatus === 'pending' ? 'En attente' : 'Annulé'}
                  <button onClick={() => setFilterStatus('')} className="hover:opacity-70">
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-base-content/30">
              <BanknotesIcon className="h-12 w-12 opacity-30 mb-3" />
              <p className="font-semibold">Aucun paiement trouvé</p>
              {hasActiveFilter && (
                <button onClick={() => { setFilterType(''); setFilterMethod(''); setFilterStatus(''); }}
                  className="btn btn-ghost btn-sm mt-2">
                  Effacer les filtres
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="text-xs text-base-content/40 uppercase tracking-wider">
                    <th className="px-4">Référence</th>
                    <th>Élève</th>
                    <th>Échéance</th>
                    <th className="text-center">Type</th>  {/* ✅ colonne type */}
                    <th className="text-center">Méthode</th>
                    <th className="text-right">Montant</th>
                    <th className="text-center">Statut</th>
                    <th className="text-right">Date</th>
                    <th className="text-right px-4">Reçu</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id} className="hover:bg-base-200/40 transition-colors">

                      {/* Référence */}
                      <td className="px-4">
                        <span className="font-mono text-xs text-base-content/60 font-semibold">
                          {p.reference ?? '—'}
                        </span>
                      </td>

                      {/* Élève */}
                      <td>
                        <div>
                          <p className="font-semibold text-sm">{p.student?.name}</p>
                          <p className="text-xs text-base-content/40 font-mono">{p.student?.matricule}</p>
                        </div>
                      </td>

                      {/* Échéance */}
                      <td>
                        <p className="text-xs text-base-content/60 max-w-[140px] truncate">
                          {p.installment?.label ?? '—'}
                        </p>
                      </td>

                      {/* ✅ Type — depuis installment.fee.type */}
                      <td className="text-center">
                        {p.installment?.fee?.type ? (
                          <span className={`badge ${TYPE_BADGE[p.installment.fee.type] ?? 'badge-ghost'} badge-sm font-semibold`}>
                            {TYPE_OPTS.find(t => t.value === p.installment.fee.type)?.label ?? p.installment.fee.type}
                          </span>
                        ) : (
                          <span className="text-xs text-base-content/30">—</span>
                        )}
                      </td>

                      {/* Méthode */}
                      <td className="text-center">
                        <span className={`badge ${METHOD_BADGE[p.method] ?? 'badge-ghost'} badge-sm font-semibold`}>
                          {METHOD_LABEL[p.method] ?? p.method}
                        </span>
                        {p.transaction_id && (
                          <p className="text-xs font-mono text-base-content/30 mt-0.5">
                            {p.transaction_id}
                          </p>
                        )}
                      </td>

                      {/* Montant */}
                      <td className="text-right">
                        <span className="font-extrabold text-success">
                          {FORMAT_AR(p.amount)}
                        </span>
                      </td>

                      {/* Statut */}
                      <td className="text-center">
                        <span className={`badge ${STATUS_BADGE[p.status] ?? 'badge-ghost'} badge-sm font-semibold`}>
                          {p.status === 'paid' ? 'Payé' :
                            p.status === 'partial' ? 'Partiel' :
                              p.status === 'pending' ? 'En attente' : 'Annulé'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="text-right">
                        <p className="text-xs text-base-content/50">
                          {p.paid_at
                            ? new Date(p.paid_at).toLocaleDateString('fr-FR', {
                              day: '2-digit', month: 'short', year: 'numeric',
                            })
                            : '—'}
                        </p>
                        {p.receiver?.name && (
                          <p className="text-xs text-base-content/30">{p.receiver.name}</p>
                        )}
                      </td>

                      {/* Reçu */}
                      <td className="text-right px-4">
                        <button onClick={() => setRecuModal(p.id)}
                          className="btn btn-ghost btn-xs gap-1 hover:btn-primary hover:text-white">
                          <DocumentTextIcon className="h-3.5 w-3.5" /> Reçu
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-2 p-4 border-t border-base-200">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="btn btn-sm btn-ghost">← Précédent</button>
              <span className="text-sm text-base-content/40">
                Page {meta.current_page} / {meta.last_page}
              </span>
              <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}
                className="btn btn-sm btn-ghost">Suivant →</button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Reçu */}
      {recuModal && (
        <RecuModal paymentId={recuModal} onClose={() => setRecuModal(null)} />
      )}
    </div>
  );
}