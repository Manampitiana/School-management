import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserGroupIcon,
  ChevronUpDownIcon,
  FunnelIcon,
  XMarkIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const PER_PAGE = 5;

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

function ChildDetailModal({ student, onClose }) {
  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Détails de l'élève</h3>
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
              <span className="badge badge-primary badge-sm">
                {student.classe?.name || 'Sans classe'}
              </span>
              <span className="badge badge-ghost badge-sm font-mono">
                {student.matricule || '—'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-0">
          {[
            { label: 'Téléphone',      value: student.phone      },
            { label: 'Date de naissance', value: student.birth_date },
            { label: 'Adresse',        value: student.address    },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2.5 border-b border-base-200 last:border-0">
              <span className="text-base-content/50 text-sm">{label}</span>
              <span className="font-medium text-sm">{value || '—'}</span>
            </div>
          ))}
        </div>

        <div className="modal-action">
          <button onClick={onClose} className="btn btn-primary btn-sm">Fermer</button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

export default function MyChildren() {
  const [children,      setChildren]      = useState([]);
  const [classes,       setClasses]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState('');
  const [filterClasse,  setFilterClasse]  = useState('');
  const [sortField,     setSortField]     = useState('name');
  const [sortDir,       setSortDir]       = useState('asc');
  const [page,          setPage]          = useState(1);
  const [selectedChild, setSelectedChild] = useState(null);

  useEffect(() => {
    Promise.all([
      axiosClient.get('/parent/children'),
      axiosClient.get('/classes'),
    ])
      .then(([childrenRes, classesRes]) => {
        setChildren(childrenRes.data);
        setClasses(classesRes.data.data ?? classesRes.data);
      })
      .catch(() => toast.error('Erreur lors du chargement'))
      .finally(() => setLoading(false));
  }, []);

  const totalChildren = children.length;
  const classCounts = classes
    .map(c => ({
      id: c.id,
      name: c.name,
      count: children.filter(s => s.class_id === c.id).length,
    }))
    .filter(c => c.count > 0);

  const filtered = children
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

  const SortIcon = ({ field }) => (
    <ChevronUpDownIcon
      className={`h-4 w-4 inline ml-1 transition-opacity ${sortField === field ? 'opacity-100 text-primary' : 'opacity-30'}`}
    />
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/50 text-sm">Chargement...</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-6">
      <PageTitle title="Mes enfants" />

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <AcademicCapIcon className="h-7 w-7 text-primary" />
            Mes enfants
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {totalChildren} enfant{totalChildren > 1 ? 's' : ''} inscrit{totalChildren > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <UserGroupIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalChildren}</p>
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

      {/* ── Filtres ───────────────────────────────────────────────────────── */}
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
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {(search || filterClasse) && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-xs text-base-content/50">{filtered.length} résultat(s)</span>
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

      {/* ── Tableau ───────────────────────────────────────────────────────── */}
      <div className="card bg-base-100 shadow border border-base-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr className="bg-base-200/60 text-base-content/70 text-xs uppercase tracking-wider">
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('name')}>
                  Nom <SortIcon field="name" />
                </th>
                <th className="cursor-pointer hover:text-primary hidden sm:table-cell" onClick={() => handleSort('matricule')}>
                  Matricule <SortIcon field="matricule" />
                </th>
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('classe')}>
                  Classe <SortIcon field="classe" />
                </th>
                <th className="hidden md:table-cell">Téléphone</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-base-content/40">
                    <AcademicCapIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Aucun enfant trouvé</p>
                  </td>
                </tr>
              ) : (
                paginated.map(child => (
                  <tr key={child.id} className="hover:bg-base-200/40 transition-colors group">
                    <td>
                      <div className="flex items-center gap-3">
                        {child.avatar ? (
                          <img
                            src={`http://localhost:8000/storage/${child.avatar}`}
                            alt="avatar"
                            className="w-10 h-10 rounded-xl object-cover"
                          />
                        ) : (
                          <AvatarInitials name={child.name} />
                        )}
                        <div>
                          <p className="font-semibold text-sm">{child.name}</p>
                          <p className="text-xs text-base-content/50">{child.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell">
                      <span className="badge badge-ghost font-mono text-xs">
                        {child.matricule || '—'}
                      </span>
                    </td>
                    <td>
                      {child.classe ? (
                        <span className="badge badge-primary badge-outline text-xs">
                          {child.classe.name}
                        </span>
                      ) : (
                        <span className="text-base-content/30 text-xs">—</span>
                      )}
                    </td>
                    <td className="hidden md:table-cell text-sm text-base-content/60">
                      {child.phone || '—'}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip tooltip-left"
                          data-tip="Voir détails"
                          onClick={() => setSelectedChild(child)}
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
            <p className="text-sm text-base-content/50">
              Page {page} / {totalPages} · {filtered.length} résultat(s)
            </p>
            <div className="join">
              <button className="join-item btn btn-sm btn-ghost"
                onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p}
                  className={`join-item btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setPage(p)}>
                  {p}
                </button>
              ))}
              <button className="join-item btn btn-sm btn-ghost"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedChild && (
        <ChildDetailModal student={selectedChild} onClose={() => setSelectedChild(null)} />
      )}
    </div>
  );
}