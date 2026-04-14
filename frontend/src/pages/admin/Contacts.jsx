import { useEffect, useState } from "react";
import {
    EnvelopeIcon, EnvelopeOpenIcon, CheckCircleIcon,
    TrashIcon, PaperAirplaneIcon, XMarkIcon,
    ChatBubbleLeftRightIcon, ClockIcon
} from "@heroicons/react/24/outline";
import axiosClient from "../../services/axios";
import { useUnread } from "../../contexts/UnreadContext";

export default function Contacts() {
    const { refreshUnread } = useUnread();
    const [contacts, setContacts]               = useState([]);
    const [loading, setLoading]                 = useState(true);
    const [selectedContact, setSelectedContact] = useState(null);
    const [replyMessage, setReplyMessage]       = useState("");
    const [sendingReply, setSendingReply]       = useState(false);
    const [filter, setFilter]                   = useState("all");
    const [expandedId, setExpandedId]           = useState(null);

    const fetchContacts = () => {
        axiosClient.get('/contacts')
            .then(({ data }) => setContacts(data))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchContacts(); }, []);

    // ── Filtrage ──
    const filtered = contacts.filter(c => {
        if (filter === "unread")  return !c.is_read;
        if (filter === "read")    return c.is_read && !c.replied_at;
        if (filter === "replied") return !!c.replied_at;
        return true;
    });

    const unreadCount  = contacts.filter(c => !c.is_read).length;
    const repliedCount = contacts.filter(c => !!c.replied_at).length;

    // ── Actions ── (tsy miova)
    const markRead = (contact) => {
        if (contact.is_read) return;
        axiosClient.patch(`/contacts/${contact.id}/mark-read`)
            .then(({ data }) => {
                setContacts(prev => prev.map(c => c.id === contact.id ? data.contact : c));
                refreshUnread();
            });
    };

    const openReply = (contact) => {
        markRead(contact);
        setSelectedContact(contact);
        setReplyMessage("");
    };

    const sendReply = () => {
        if (!replyMessage.trim()) return;
        setSendingReply(true);
        axiosClient.post(`/contacts/${selectedContact.id}/reply`, { message: replyMessage })
            .then(({ data }) => {
                setContacts(prev => prev.map(c => c.id === selectedContact.id ? data.contact : c));
                setSelectedContact(null);
                refreshUnread();
            })
            .catch(() => alert("Échec de l'envoi."))
            .finally(() => setSendingReply(false));
    };

    const deleteContact = (id) => {
        if (!confirm("Supprimer ce message ?")) return;
        axiosClient.delete(`/contacts/${id}`)
            .then(() => {
                setContacts(prev => prev.filter(c => c.id !== id));
                refreshUnread();
            });
    };

    const toggleExpand = (id, contact) => {
        markRead(contact);
        setExpandedId(prev => prev === id ? null : id);
    };

    // ── Badge status ──
    const StatusBadge = ({ contact }) => {
        if (contact.replied_at)
            return <span className="badge badge-success gap-1 text-xs whitespace-nowrap"><PaperAirplaneIcon className="w-3 h-3" />Répondu</span>;
        if (contact.is_read)
            return <span className="badge badge-ghost gap-1 text-xs whitespace-nowrap"><EnvelopeOpenIcon className="w-3 h-3" />Lu</span>;
        return <span className="badge badge-warning gap-1 text-xs whitespace-nowrap animate-pulse"><EnvelopeIcon className="w-3 h-3" />Non lu</span>;
    };

    // ── Skeleton loading (carte placeholder) ──
    const SkeletonCard = () => (
        <div className="card bg-base-100 shadow-sm border border-base-200 animate-pulse">
            <div className="card-body p-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                    {/* Avatar skeleton */}
                    <div className="skeleton w-10 h-10 rounded-full shrink-0"></div>

                    {/* Contenu principal */}
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="skeleton h-5 w-32"></div>
                            <div className="skeleton h-5 w-20"></div>
                        </div>
                        <div className="skeleton h-4 w-48"></div>
                        <div className="space-y-1">
                            <div className="skeleton h-4 w-full"></div>
                            <div className="skeleton h-4 w-5/6"></div>
                        </div>
                    </div>

                    {/* Actions skeleton */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0">
                        <div className="skeleton h-4 w-24"></div>
                        <div className="flex gap-1">
                            <div className="skeleton w-8 h-8 rounded-btn"></div>
                            <div className="skeleton w-8 h-8 rounded-btn"></div>
                            <div className="skeleton w-8 h-8 rounded-btn"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Raha mbola loading -> mampiseho skeleton carte (3 na 4)
    if (loading) {
        return (
            <div className="p-4 md:p-6 max-w-7xl mx-auto">
                {/* Header skeleton */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <div className="skeleton h-8 w-48"></div>
                        <div className="skeleton h-4 w-64 mt-2"></div>
                    </div>
                </div>

                {/* Filtres skeleton */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="skeleton h-8 w-24"></div>
                    ))}
                </div>

                {/* Liste skeleton (3 cartes) */}
                <div className="flex flex-col gap-3">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                </div>
            </div>
        );
    }

    // Raha vita ny loading -> mampiseho ny tena contenu (tsy miova)
    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <ChatBubbleLeftRightIcon className="w-7 h-7 text-primary" />
                        Messages reçus
                    </h1>
                    <p className="text-base-content/60 text-sm mt-1">
                        {contacts.length} message(s) —
                        <span className="text-warning font-medium"> {unreadCount} non lu(s)</span> —
                        <span className="text-success font-medium"> {repliedCount} répondu(s)</span>
                    </p>
                </div>
            </div>

            {/* ── Filtres ── */}
            <div className="flex flex-wrap gap-2 mb-4">
                {[
                    { key: "all",     label: "Tous",     count: contacts.length },
                    { key: "unread",  label: "Non lus",  count: unreadCount },
                    { key: "read",    label: "Lus",      count: contacts.filter(c => c.is_read && !c.replied_at).length },
                    { key: "replied", label: "Répondus", count: repliedCount },
                ].map(f => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`btn btn-sm gap-1 ${filter === f.key ? 'btn-primary' : 'btn-ghost'}`}
                    >
                        {f.label}
                        <span className={`badge badge-sm ${filter === f.key ? 'badge-primary-content' : 'badge-ghost'}`}>
                            {f.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* ── Liste réelle ── */}
            {filtered.length === 0 ? (
                <div className="text-center py-20 text-base-content/40">
                    <EnvelopeOpenIcon className="w-12 h-12 mx-auto mb-2" />
                    <p>Aucun message dans cette catégorie</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filtered.map(contact => (
                        <div key={contact.id}
                            className={`card bg-base-100 shadow-sm border transition-all duration-200
                                ${!contact.is_read ? 'border-warning/50 bg-warning/5' : 'border-base-200'}`}
                        >
                            <div className="card-body p-4">
                                <div className="flex flex-col sm:flex-row sm:items-start gap-3">

                                    {/* Avatar */}
                                    <div className="avatar placeholder shrink-0">
                                        <div className={`w-10 h-10 rounded-full text-white text-sm font-bold
                                            ${contact.replied_at ? 'bg-success' : !contact.is_read ? 'bg-warning' : 'bg-neutral'}`}>
                                            <span>{contact.name?.charAt(0).toUpperCase()}</span>
                                        </div>
                                    </div>

                                    {/* Infos */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <span className="font-semibold">{contact.name}</span>
                                            <StatusBadge contact={contact} />
                                        </div>
                                        <p className="text-sm text-base-content/60 mb-1">{contact.email}</p>

                                        <p
                                            className={`text-sm text-base-content/80 cursor-pointer
                                                ${expandedId === contact.id ? '' : 'line-clamp-2'}`}
                                            onClick={() => toggleExpand(contact.id, contact)}
                                        >
                                            {contact.message}
                                        </p>
                                        {contact.message?.length > 120 && (
                                            <button
                                                className="text-xs text-primary mt-1"
                                                onClick={() => toggleExpand(contact.id, contact)}
                                            >
                                                {expandedId === contact.id ? 'Voir moins ▲' : 'Voir plus ▼'}
                                            </button>
                                        )}

                                        {contact.replied_at && contact.replied_message && (
                                            <div className="mt-3 p-3 bg-success/10 border border-success/20 rounded-lg">
                                                <p className="text-xs text-success font-semibold mb-1 flex items-center gap-1">
                                                    <PaperAirplaneIcon className="w-3 h-3" />
                                                    Votre réponse — {new Date(contact.replied_at).toLocaleDateString()}
                                                </p>
                                                <p className="text-sm text-base-content/70">{contact.replied_message}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Date + Actions */}
                                    <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0">
                                        <span className="text-xs text-base-content/40 flex items-center gap-1 whitespace-nowrap">
                                            <ClockIcon className="w-3 h-3" />
                                            {new Date(contact.created_at).toLocaleDateString('fr-FR', {
                                                day: '2-digit', month: 'short', year: 'numeric'
                                            })}
                                        </span>
                                        <div className="flex gap-1">
                                            {!contact.is_read && (
                                                <button
                                                    className="btn btn-ghost btn-xs tooltip"
                                                    data-tip="Marquer comme lu"
                                                    onClick={() => markRead(contact)}
                                                >
                                                    <CheckCircleIcon className="w-4 h-4 text-success" />
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-primary btn-xs gap-1"
                                                onClick={() => openReply(contact)}
                                            >
                                                <PaperAirplaneIcon className="w-3 h-3" />
                                                <span className="hidden sm:inline">
                                                    {contact.replied_at ? 'Re-répondre' : 'Répondre'}
                                                </span>
                                            </button>
                                            <button
                                                className="btn btn-ghost btn-xs text-error tooltip"
                                                data-tip="Supprimer"
                                                onClick={() => deleteContact(contact.id)}
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Modal réponse ── (tsy miova) */}
            {selectedContact && (
                <div className="modal modal-open modal-bottom sm:modal-middle">
                    <div className="modal-box w-full max-w-lg">
                        <button
                            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                            onClick={() => setSelectedContact(null)}
                        >
                            <XMarkIcon className="w-4 h-4" />
                        </button>

                        <h3 className="font-bold text-lg mb-1">
                            Répondre à {selectedContact.name}
                        </h3>
                        <p className="text-sm text-base-content/50 mb-4">{selectedContact.email}</p>

                        <div className="bg-base-200 rounded-lg p-3 mb-4">
                            <p className="text-xs text-base-content/50 mb-1">Message original :</p>
                            <p className="text-sm">{selectedContact.message}</p>
                        </div>

                        <textarea
                            className="textarea textarea-bordered w-full h-32 resize-none"
                            placeholder="Votre réponse..."
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            autoFocus
                        />

                        <div className="modal-action">
                            <button
                                className="btn btn-primary gap-2"
                                onClick={sendReply}
                                disabled={sendingReply || !replyMessage.trim()}
                            >
                                {sendingReply
                                    ? <><span className="loading loading-spinner loading-xs" />Envoi...</>
                                    : <><PaperAirplaneIcon className="w-4 h-4" />Envoyer</>
                                }
                            </button>
                            <button className="btn btn-ghost" onClick={() => setSelectedContact(null)}>
                                Annuler
                            </button>
                        </div>
                    </div>
                    <div className="modal-backdrop" onClick={() => setSelectedContact(null)} />
                </div>
            )}
        </div>
    );
}