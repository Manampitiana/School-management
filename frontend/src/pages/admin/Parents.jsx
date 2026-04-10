import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
    XMarkIcon,
    EyeIcon,
    ExclamationCircleIcon,
    UserGroupIcon,
    MagnifyingGlassIcon,
    ClipboardDocumentIcon,
    CheckCircleIcon,
    CheckIcon,
    UserIcon,
    PhoneIcon,
    MapPinIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronUpDownIcon,
} from '@heroicons/react/24/outline';

const PER_PAGE = 8;

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
    return (
        <div
            className={`animate-pulse bg-base-200 rounded-xl ${className}`}
            style={style}
        />
    );
}

// ── Parents Skeleton ──────────────────────────────────────────────────────────
function ParentsSkeleton() {
    return (
        <div className="p-4 lg:p-6 space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                    <Sk className="h-8 w-36" />
                    <Sk className="h-4 w-44" />
                </div>
                <Sk className="h-11 w-48 rounded-lg" />
            </div>

            {/* Search bar */}
            <Sk className="h-12 w-full max-w-md rounded-lg" />

            {/* Table */}
            <div className="card bg-base-100 border border-base-200 shadow overflow-hidden">
                {/* Table header */}
                <div className="px-4 py-3 bg-base-200/60 flex gap-6">
                    <Sk className="h-4 w-20" />
                    <Sk className="h-4 w-20 hidden sm:block" />
                    <Sk className="h-4 w-24 hidden md:block" />
                    <Sk className="h-4 w-16" />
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
                                <div className="space-y-1.5 flex-1">
                                    <Sk className="h-4 w-32" style={{ animationDelay: `${i * 50 + 20}ms` }} />
                                    <Sk className="h-3 w-40" style={{ animationDelay: `${i * 50 + 40}ms` }} />
                                </div>
                            </div>

                            {/* Téléphone */}
                            <Sk
                                className="h-4 w-24 hidden sm:block"
                                style={{ animationDelay: `${i * 50 + 30}ms` }}
                            />

                            {/* Adresse */}
                            <Sk
                                className="h-4 w-28 hidden md:block"
                                style={{ animationDelay: `${i * 50 + 50}ms` }}
                            />

                            {/* Enfants badge */}
                            <Sk
                                className="h-6 w-20 rounded-full"
                                style={{ animationDelay: `${i * 50 + 60}ms` }}
                            />

                            {/* Actions */}
                            <div className="flex gap-1 ml-auto shrink-0">
                                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 70}ms` }} />
                                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 80}ms` }} />
                                <Sk className="w-7 h-7 rounded-full" style={{ animationDelay: `${i * 50 + 90}ms` }} />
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

// ─── Modal Credentials ────────────────────────────────────────────────────────
function CredentialsModal({ parent, password, onClose }) {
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
        const text = `Nom: ${parent.name}\nEmail: ${parent.email}\nMot de passe: ${password}`;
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
                <div className="flex flex-col items-center gap-2 mb-6 text-center">
                    <div className="p-3 bg-success/10 rounded-full">
                        <CheckCircleIcon className="h-10 w-10 text-success" />
                    </div>
                    <h3 className="font-bold text-xl">Compte créé avec succès !</h3>
                    <p className="text-base-content/50 text-sm leading-relaxed">
                        Transmettez ces identifiants au parent.
                    </p>
                    <div className="alert alert-warning py-2 text-xs">
                        <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                        <span>Le mot de passe ne sera <strong>plus affiché</strong> après fermeture de cette fenêtre.</span>
                    </div>
                </div>

                <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl gap-3">
                        <div className="min-w-0">
                            <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider mb-0.5">Nom complet</p>
                            <p className="font-semibold truncate">{parent.name}</p>
                        </div>
                        <CopyBtn field="name" value={parent.name} />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl gap-3">
                        <div className="min-w-0">
                            <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider mb-0.5">Email</p>
                            <p className="font-semibold truncate">{parent.email}</p>
                        </div>
                        <CopyBtn field="email" value={parent.email} />
                    </div>
                    <div className="flex items-center justify-between p-3.5 bg-warning/10 border-2 border-warning/40 rounded-xl gap-3">
                        <div className="min-w-0">
                            <p className="text-xs text-warning font-bold uppercase tracking-wider mb-0.5">Mot de passe</p>
                            <p className="font-bold font-mono text-xl tracking-widest">{password}</p>
                        </div>
                        <CopyBtn field="password" value={password} />
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={copyAll}
                        className={`btn flex-1 gap-2 ${copiedField === 'all' ? 'btn-success' : 'btn-outline'}`}
                    >
                        {copiedField === 'all'
                            ? <><CheckIcon className="h-4 w-4" /> Copié !</>
                            : <><ClipboardDocumentIcon className="h-4 w-4" /> Tout copier</>}
                    </button>
                    <button onClick={onClose} className="btn btn-primary flex-1">Fermer</button>
                </div>
            </div>
        </dialog>
    );
}

// ─── Modal Formulaire Parent ──────────────────────────────────────────────────
function ParentModal({ parent, onClose, onSave }) {
    const isEdit = !!parent;
    const [form, setForm] = useState({
        name:     parent?.name     || '',
        email:    parent?.email    || '',
        phone:    parent?.phone    || '',
        address:  parent?.address  || '',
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
            name:    form.name,
            email:   form.email,
            phone:   form.phone   || null,
            address: form.address || null,
        };
        if (form.password) payload.password = form.password;

        try {
            await onSave({ ...payload, id: parent?.id });
            onClose();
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
            <div className="modal-box max-w-md w-full">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-xl flex items-center gap-2">
                        <UserIcon className="h-6 w-6 text-primary" />
                        {isEdit ? 'Modifier le parent' : 'Nouveau parent'}
                    </h3>
                    <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>

                {!isEdit && (
                    <div className="alert alert-info py-2 mb-4 text-sm">
                        <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                        <span>Un mot de passe sera <strong>généré automatiquement</strong> si vous n'en saisissez pas.</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">

                        <div className="form-control col-span-2">
                            <label className="label py-1">
                                <span className="label-text font-semibold text-sm">Nom complet <span className="text-error">*</span></span>
                            </label>
                            <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.name ? 'input-error' : ''}`}>
                                <UserIcon className="h-4 w-4 opacity-40 shrink-0" />
                                <input name="name" type="text" className="grow" value={form.name} onChange={handleChange} placeholder="Jean Dupont" required />
                            </label>
                            {errors.name && (
                                <label className="label py-0.5">
                                    <span className="label-text-alt text-error flex items-center gap-1">
                                        <ExclamationCircleIcon className="h-3 w-3" />
                                        {Array.isArray(errors.name) ? errors.name[0] : errors.name}
                                    </span>
                                </label>
                            )}
                        </div>

                        <div className="form-control col-span-2">
                            <label className="label py-1">
                                <span className="label-text font-semibold text-sm">Email <span className="text-error">*</span></span>
                            </label>
                            <input
                                name="email" type="email"
                                className={`input input-bordered focus:input-primary w-full ${errors.email ? 'input-error' : ''}`}
                                value={form.email} onChange={handleChange}
                                placeholder="jean.dupont@email.com" required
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
                            <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
                                <PhoneIcon className="h-4 w-4 opacity-40 shrink-0" />
                                <input name="phone" type="text" className="grow" value={form.phone} onChange={handleChange} placeholder="034 00 000 00" />
                            </label>
                        </div>

                        <div className="form-control">
                            <label className="label py-1">
                                <span className="label-text font-semibold text-sm">Adresse</span>
                            </label>
                            <label className="input input-bordered flex items-center gap-2 focus-within:input-primary">
                                <MapPinIcon className="h-4 w-4 opacity-40 shrink-0" />
                                <input name="address" type="text" className="grow" value={form.address} onChange={handleChange} placeholder="Antananarivo" />
                            </label>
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
                                placeholder={isEdit ? 'Laisser vide pour ne pas changer' : 'Généré automatiquement si vide'}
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

// ─── Modal Détail Parent ──────────────────────────────────────────────────────
function ParentDetailModal({ parent, onClose, onEdit }) {
    const [detail, setDetail]   = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient.get(`/parents/${parent.id}`)
            .then(({ data }) => setDetail(data))
            .catch(() => toast.error('Erreur de chargement'))
            .finally(() => setLoading(false));
    }, [parent.id]);

    return (
        <dialog open className="modal modal-open">
            <div className="modal-box max-w-md w-full">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Détail du parent</h3>
                    <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>

                {loading ? (
                    /* Skeleton inside modal detail */
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-base-200 rounded-xl">
                            <Sk className="w-14 h-14 rounded-xl shrink-0" />
                            <div className="space-y-2 flex-1">
                                <Sk className="h-5 w-36" />
                                <Sk className="h-4 w-44" />
                                <Sk className="h-5 w-20 rounded-full" />
                            </div>
                        </div>
                        <div className="space-y-0">
                            {Array.from({ length: 2 }).map((_, i) => (
                                <div key={i} className="flex justify-between py-2.5 border-b border-base-200 last:border-0">
                                    <Sk className="h-4 w-20" style={{ animationDelay: `${i * 60}ms` }} />
                                    <Sk className="h-4 w-28" style={{ animationDelay: `${i * 60 + 30}ms` }} />
                                </div>
                            ))}
                        </div>
                        <div className="space-y-2">
                            <Sk className="h-3 w-24" />
                            {Array.from({ length: 2 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-2 p-2 bg-base-200 rounded-lg">
                                    <Sk className="w-7 h-7 rounded-lg shrink-0" style={{ animationDelay: `${i * 60}ms` }} />
                                    <div className="space-y-1 flex-1">
                                        <Sk className="h-3.5 w-28" style={{ animationDelay: `${i * 60 + 20}ms` }} />
                                        <Sk className="h-3 w-36" style={{ animationDelay: `${i * 60 + 40}ms` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-4 mb-5 p-4 bg-base-200 rounded-xl">
                            {parent.avatar ? (
                                <img src={`http://localhost:8000/storage/${parent.avatar}`} alt="avatar" className="w-10 h-10 rounded-xl object-cover" />
                            ) : (
                                <AvatarInitials name={detail.name} size="lg" />
                            )}
                            <div>
                                <h4 className="font-bold text-lg">{detail.name}</h4>
                                <p className="text-base-content/60 text-sm">{detail.email}</p>
                                <span className="badge badge-primary badge-sm mt-1">
                                    {detail.children_count || 0} enfant{(detail.children_count || 0) > 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-0 mb-4">
                            {[
                                { label: 'Téléphone', value: detail.phone },
                                { label: 'Adresse',   value: detail.address },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between py-2.5 border-b border-base-200 last:border-0">
                                    <span className="text-base-content/50 text-sm">{label}</span>
                                    <span className="font-medium text-sm">{value || '—'}</span>
                                </div>
                            ))}
                        </div>

                        {detail.children?.length > 0 ? (
                            <div>
                                <p className="text-xs font-semibold text-base-content/40 uppercase tracking-wider mb-2">
                                    Enfants ({detail.children.length})
                                </p>
                                <div className="space-y-1 max-h-40 overflow-y-auto">
                                    {detail.children.map(child => (
                                        <div key={child.id} className="flex items-center gap-2 p-2 bg-base-200 rounded-lg">
                                            <div className="w-7 h-7 rounded-lg bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                                                {child.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium leading-none">{child.name}</p>
                                                <p className="text-xs text-base-content/40">
                                                    {child.classe?.name || 'Sans classe'} · <span className="font-mono">{child.matricule}</span>
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-3 text-base-content/30 text-sm">
                                Aucun enfant associé
                            </div>
                        )}
                    </>
                )}

                <div className="modal-action">
                    <button onClick={onClose} className="btn btn-ghost btn-sm">Fermer</button>
                    <button onClick={() => { onClose(); onEdit(parent); }} className="btn btn-primary btn-sm">
                        <PencilSquareIcon className="h-4 w-4" /> Modifier
                    </button>
                </div>
            </div>
            <div className="modal-backdrop bg-black/40" onClick={onClose} />
        </dialog>
    );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Parents() {
    const [parents,       setParents]       = useState([]);
    const [loadingData,   setLoadingData]   = useState(true);
    const [search,        setSearch]        = useState('');
    const [sortField,     setSortField]     = useState('name');
    const [sortDir,       setSortDir]       = useState('asc');
    const [page,          setPage]          = useState(1);
    const [modalAdd,      setModalAdd]      = useState(false);
    const [modalEdit,     setModalEdit]     = useState(null);
    const [modalDetail,   setModalDetail]   = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleting,      setDeleting]      = useState(false);
    const [credentials,   setCredentials]   = useState(null);

    useEffect(() => {
        axiosClient.get('/parents')
            .then(({ data }) => setParents(Array.isArray(data) ? data : []))
            .catch(() => toast.error('Erreur de chargement'))
            .finally(() => setLoadingData(false));
    }, []);

    const filtered = parents
        .filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.email.toLowerCase().includes(search.toLowerCase()) ||
            (p.phone || '').includes(search)
        )
        .sort((a, b) => {
            const av = a[sortField] || '';
            const bv = b[sortField] || '';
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
            const { data } = await axiosClient.put(`/parents/${form.id}`, form);
            setParents(prev => prev.map(p => p.id === form.id ? data.parent : p));
            toast.success('Parent modifié !');
        } else {
            const { data } = await axiosClient.post('/parents', form);
            setParents(prev => [data.parent, ...prev]);
            setCredentials({ parent: data.parent, password: data.plain_password });
        }
        setPage(1);
    };

    const handleDelete = async (id) => {
        setDeleting(true);
        try {
            await axiosClient.delete(`/parents/${id}`);
            setParents(prev => prev.filter(p => p.id !== id));
            toast.success('Parent supprimé avec succès');
            setDeleteConfirm(null);
        } catch {
            toast.error('Erreur lors de la suppression');
        } finally {
            setDeleting(false);
        }
    };

    const SortIcon = ({ field }) => (
        <ChevronUpDownIcon
            className={`h-4 w-4 inline ml-1 ${sortField === field ? 'opacity-100 text-primary' : 'opacity-30'}`}
        />
    );

    // ── Skeleton ──────────────────────────────────────────────────────────────
    if (loadingData) return <ParentsSkeleton />;

    return (
        <div className="p-4 lg:p-6 space-y-6">

            {/* ── Header ─────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
                        <UserGroupIcon className="h-7 w-7 text-primary" />
                        Parents
                    </h1>
                    <p className="text-base-content/50 text-sm mt-0.5">
                        {parents.length} parent{parents.length > 1 ? 's' : ''} enregistrés
                    </p>
                </div>
                <button onClick={() => setModalAdd(true)} className="btn btn-primary gap-2 shadow-lg">
                    <PlusIcon className="h-5 w-5" />
                    Ajouter un parent
                </button>
            </div>

            {/* ── Recherche ──────────────────────────────────────── */}
            <label className="input input-bordered flex items-center gap-2 focus-within:input-primary max-w-md">
                <MagnifyingGlassIcon className="h-4 w-4 opacity-50" />
                <input
                    type="text"
                    placeholder="Rechercher par nom, email, téléphone..."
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

            {/* ── Table ──────────────────────────────────────────── */}
            <div className="card bg-base-100 shadow border border-base-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table table-zebra w-full">
                        <thead>
                            <tr className="bg-base-200/60 text-base-content/70 text-xs uppercase tracking-wider">
                                <th className="cursor-pointer hover:text-primary" onClick={() => handleSort('name')}>
                                    Parent <SortIcon field="name" />
                                </th>
                                <th className="hidden sm:table-cell">Téléphone</th>
                                <th className="hidden md:table-cell">Adresse</th>
                                <th>Enfants</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-16 text-base-content/40">
                                        <UserGroupIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                                        <p className="font-medium">Aucun parent trouvé</p>
                                        {!search && (
                                            <button onClick={() => setModalAdd(true)} className="btn btn-primary btn-sm mt-3">
                                                <PlusIcon className="h-4 w-4" /> Ajouter le premier parent
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : paginated.map((parent) => (
                                <tr key={parent.id} className="hover:bg-base-200/40 transition-colors group">
                                    <td>
                                        <div className="flex items-center gap-3">
                                            {parent.avatar ? (
                                                <img src={`http://localhost:8000/storage/${parent.avatar}`} alt="avatar" className="w-10 h-10 rounded-xl object-cover" />
                                            ) : (
                                                <AvatarInitials name={parent.name} />
                                            )}
                                            <div>
                                                <p className="font-semibold text-sm">{parent.name}</p>
                                                <p className="text-xs text-base-content/50">{parent.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden sm:table-cell text-sm text-base-content/60">{parent.phone || '—'}</td>
                                    <td className="hidden md:table-cell text-sm text-base-content/60 max-w-xs truncate">{parent.address || '—'}</td>
                                    <td>
                                        <span className={`badge badge-sm ${(parent.children_count || 0) > 0 ? 'badge-primary' : 'badge-ghost'}`}>
                                            {parent.children_count || 0} enfant{(parent.children_count || 0) > 1 ? 's' : ''}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                            <button className="btn btn-ghost btn-xs btn-circle tooltip" data-tip="Voir" onClick={() => setModalDetail(parent)}>
                                                <EyeIcon className="h-4 w-4" />
                                            </button>
                                            <button className="btn btn-ghost btn-xs btn-circle tooltip text-info" data-tip="Modifier" onClick={() => setModalEdit(parent)}>
                                                <PencilSquareIcon className="h-4 w-4" />
                                            </button>
                                            <button className="btn btn-ghost btn-xs btn-circle tooltip text-error" data-tip="Supprimer" onClick={() => setDeleteConfirm(parent)}>
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
                        <p className="text-sm text-base-content/50">
                            Page {page} sur {totalPages} · {filtered.length} résultats
                        </p>
                        <div className="join">
                            <button className="join-item btn btn-sm btn-ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                                <ChevronLeftIcon className="h-4 w-4" />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                <button key={p} className={`join-item btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPage(p)}>
                                    {p}
                                </button>
                            ))}
                            <button className="join-item btn btn-sm btn-ghost" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                                <ChevronRightIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Modals ─────────────────────────────────────────── */}
            {modalAdd    && <ParentModal onClose={() => setModalAdd(false)} onSave={handleSave} />}
            {modalEdit   && <ParentModal parent={modalEdit} onClose={() => setModalEdit(null)} onSave={handleSave} />}
            {modalDetail && <ParentDetailModal parent={modalDetail} onClose={() => setModalDetail(null)} onEdit={(p) => setModalEdit(p)} />}

            {credentials && (
                <CredentialsModal
                    parent={credentials.parent}
                    password={credentials.password}
                    onClose={() => setCredentials(null)}
                />
            )}

            {deleteConfirm && (
                <dialog open className="modal modal-open">
                    <div className="modal-box max-w-sm">
                        <div className="flex flex-col items-center text-center gap-3 py-2">
                            <div className="p-3 bg-error/10 rounded-full">
                                <TrashIcon className="h-8 w-8 text-error" />
                            </div>
                            <h3 className="font-bold text-lg">Supprimer le parent ?</h3>
                            <p className="text-base-content/60 text-sm">
                                <strong>{deleteConfirm.name}</strong> sera définitivement supprimé.
                            </p>
                            {(deleteConfirm.children_count || 0) > 0 && (
                                <div className="alert alert-warning py-2 text-sm">
                                    <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                                    <span>
                                        Ce parent a <strong>{deleteConfirm.children_count} enfant(s)</strong>.
                                        Ils ne seront pas supprimés mais leur lien sera retiré.
                                    </span>
                                </div>
                            )}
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