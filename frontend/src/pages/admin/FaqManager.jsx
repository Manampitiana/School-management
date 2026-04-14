// src/pages/admin/FaqManager.jsx
import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ChevronUpDownIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';

// ─── Modal fanampiana / fanovana FAQ ─────────────────────────────────────────
function FaqModal({ faq, onClose, onSave }) {
  const isEdit = !!faq;
  const [form, setForm] = useState({
    question: faq?.question || '',
    answer: faq?.answer || '',
    order: faq?.order || 0,
    is_active: faq?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (isEdit) {
        await axiosClient.put(`/faqs/${faq.id}`, form);
        toast.success('FAQ modifiée avec succès');
      } else {
        await axiosClient.post('/faqs', form);
        toast.success('FAQ ajoutée avec succès');
      }
      onSave();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        toast.error('Erreur lors de la sauvegarde');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <QuestionMarkCircleIcon className="h-6 w-6 text-primary" />
            {isEdit ? 'Modifier la FAQ' : 'Nouvelle FAQ'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Question <span className="text-error">*</span></span>
            </label>
            <input
              type="text"
              name="question"
              className={`input input-bordered w-full ${errors.question ? 'input-error' : ''}`}
              value={form.question}
              onChange={handleChange}
              required
            />
            {errors.question && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.question[0]}</span>
              </label>
            )}
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Réponse <span className="text-error">*</span></span>
            </label>
            <textarea
              name="answer"
              rows="5"
              className={`textarea textarea-bordered w-full ${errors.answer ? 'textarea-error' : ''}`}
              value={form.answer}
              onChange={handleChange}
              required
            />
            {errors.answer && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.answer[0]}</span>
              </label>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Ordre d'affichage</span>
              </label>
              <input
                type="number"
                name="order"
                className="input input-bordered w-full"
                value={form.order}
                onChange={handleChange}
              />
              <label className="label">
                <span className="label-text-alt text-base-content/50">Plus petit nombre = plus haut</span>
              </label>
            </div>

            <div className="form-control">
              <label className="label cursor-pointer justify-start gap-3">
                <span className="label-text font-semibold">Active</span>
                <input
                  type="checkbox"
                  name="is_active"
                  className="toggle toggle-primary"
                  checked={form.is_active}
                  onChange={handleChange}
                />
              </label>
              <label className="label">
                <span className="label-text-alt text-base-content/50">Seules les FAQ actives sont visibles sur le site</span>
              </label>
            </div>
          </div>

          <div className="modal-action pt-4">
            <button type="button" onClick={onClose} className="btn btn-ghost">Annuler</button>
            <button
              type="submit"
              className={`btn btn-primary ${saving ? 'loading' : ''}`}
              disabled={saving}
            >
              {saving ? 'Enregistrement...' : (isEdit ? 'Modifier' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Modal confirmation de suppression ───────────────────────────────────────
function DeleteConfirmModal({ faq, onClose, onConfirm, deleting }) {
  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-sm">
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <div className="p-3 bg-error/10 rounded-full">
            <TrashIcon className="h-8 w-8 text-error" />
          </div>
          <h3 className="font-bold text-lg">Supprimer cette FAQ ?</h3>
          <p className="text-base-content/60 text-sm">
            <strong>{faq?.question}</strong> sera définitivement supprimé.
          </p>
        </div>
        <div className="modal-action justify-center gap-3">
          <button onClick={onClose} className="btn btn-ghost" disabled={deleting}>
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className={`btn btn-error gap-2 ${deleting ? 'loading' : ''}`}
            disabled={deleting}
          >
            {!deleting && <TrashIcon className="h-4 w-4" />}
            {deleting ? 'Suppression...' : 'Supprimer'}
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={() => !deleting && onClose()} />
    </dialog>
  );
}

// ─── Skeleton loading : tableau avec 4 lignes factices ───────────────────────
function FaqTableSkeleton() {
  return (
    <div className="card bg-base-100 shadow border border-base-200 overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead>
            <tr className="bg-base-200/60 text-base-content/70 text-xs uppercase tracking-wider">
              <th>Ordre</th>
              <th>Question</th>
              <th>Réponse (aperçu)</th>
              <th className="text-center">Statut</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(4)].map((_, i) => (
              <tr key={i} className="hover:bg-base-200/40">
                <td className="w-20 text-center"><div className="skeleton h-4 w-8 mx-auto"></div></td>
                <td className="max-w-xs"><div className="skeleton h-4 w-48"></div></td>
                <td className="max-w-md"><div className="skeleton h-4 w-64"></div></td>
                <td className="text-center"><div className="skeleton h-5 w-16 mx-auto rounded-full"></div></td>
                <td className="text-right"><div className="flex justify-end gap-1"><div className="skeleton h-8 w-8 rounded-btn"></div><div className="skeleton h-8 w-8 rounded-btn"></div></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Page principale ─────────────────────────────────────────────────────────
export default function FaqManager() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('order');
  const [sortDir, setSortDir] = useState('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Charger les FAQ
  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/faqs');
      setFaqs(res.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des FAQ');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  // Tri et filtre
  const filtered = faqs
    .filter(f =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let av = a[sortField] ?? '';
      let bv = b[sortField] ?? '';
      if (sortField === 'order') {
        av = parseInt(av);
        bv = parseInt(bv);
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      av = String(av).toLowerCase();
      bv = String(bv).toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }) => (
    <ChevronUpDownIcon
      className={`h-4 w-4 inline ml-1 transition-opacity ${
        sortField === field ? 'opacity-100 text-primary' : 'opacity-30'
      }`}
    />
  );

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`/faqs/${deleteConfirm.id}`);
      toast.success('FAQ supprimée');
      setDeleteConfirm(null);
      fetchFaqs();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (faq) => {
    setEditingFaq(faq);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingFaq(null);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingFaq(null);
  };

  const handleSaveSuccess = () => {
    fetchFaqs();
  };

  // Raha mbola loading -> mampiseho skeleton (tsy misy spinner)
  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        {/* Header + bouton (mitovy nefa misy skeleton kely) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="skeleton h-8 w-64"></div>
            <div className="skeleton h-4 w-32 mt-2"></div>
          </div>
          <div className="skeleton h-10 w-36 rounded-btn"></div>
        </div>

        {/* Barre de recherche skeleton */}
        <div className="card bg-base-100 shadow border border-base-200">
          <div className="card-body p-4">
            <div className="skeleton h-10 w-full rounded-lg"></div>
          </div>
        </div>

        {/* Tableau skeleton */}
        <FaqTableSkeleton />
      </div>
    );
  }

  // Raha vita ny loading -> mampiseho ny tena contenu
  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <QuestionMarkCircleIcon className="h-7 w-7 text-primary" />
            Gestion des FAQ
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {faqs.length} question{faqs.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <button onClick={handleAdd} className="btn btn-primary gap-2 shadow-lg">
          <PlusIcon className="h-5 w-5" />
          Ajouter une FAQ
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="card bg-base-100 shadow border border-base-200">
        <div className="card-body p-4">
          <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
            <MagnifyingGlassIcon className="h-4 w-4 opacity-50" />
            <input
              type="text"
              placeholder="Rechercher par question ou réponse..."
              className="grow"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" />
              </button>
            )}
          </label>
        </div>
      </div>

      {/* Tableau des FAQ */}
      <div className="card bg-base-100 shadow border border-base-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr className="bg-base-200/60 text-base-content/70 text-xs uppercase tracking-wider">
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('order')}>
                  Ordre <SortIcon field="order" />
                </th>
                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('question')}>
                  Question <SortIcon field="question" />
                </th>
                <th>Réponse (aperçu)</th>
                <th className="cursor-pointer hover:text-primary text-center" onClick={() => handleSort('is_active')}>
                  Statut <SortIcon field="is_active" />
                </th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-base-content/40">
                    <QuestionMarkCircleIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Aucune FAQ trouvée</p>
                    <button onClick={handleAdd} className="btn btn-primary btn-sm mt-3">
                      <PlusIcon className="h-4 w-4" /> Ajouter une FAQ
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((faq) => (
                  <tr key={faq.id} className="hover:bg-base-200/40 transition-colors">
                    <td className="w-20 text-center font-mono">{faq.order}</td>
                    <td className="max-w-xs">
                      <p className="font-semibold text-sm line-clamp-2">{faq.question}</p>
                    </td>
                    <td className="max-w-md">
                      <p className="text-sm text-base-content/70 line-clamp-2">{faq.answer}</p>
                    </td>
                    <td className="text-center">
                      {faq.is_active ? (
                        <span className="badge badge-success badge-sm">Active</span>
                      ) : (
                        <span className="badge badge-ghost badge-sm">Inactive</span>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip text-info"
                          data-tip="Modifier"
                          onClick={() => handleEdit(faq)}
                        >
                          <PencilSquareIcon className="h-4 w-4" />
                        </button>
                        <button
                          className="btn btn-ghost btn-xs btn-circle tooltip text-error"
                          data-tip="Supprimer"
                          onClick={() => setDeleteConfirm(faq)}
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
      </div>

      {/* Modals */}
      {modalOpen && (
        <FaqModal
          faq={editingFaq}
          onClose={handleModalClose}
          onSave={handleSaveSuccess}
        />
      )}

      {deleteConfirm && (
        <DeleteConfirmModal
          faq={deleteConfirm}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  );
}