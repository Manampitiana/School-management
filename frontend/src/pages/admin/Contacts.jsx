import { useEffect, useState } from "react";
import { EnvelopeIcon, CheckIcon } from "@heroicons/react/24/outline";
import axiosClient from "../../services/axios";

export default function Contacts() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedContact, setSelectedContact] = useState(null);
    const [replyMessage, setReplyMessage] = useState("");
    const [sendingReply, setSendingReply] = useState(false);

    useEffect(() => {
        axiosClient.get('/contacts')
            .then(({ data }) => {
                setContacts(data);
            })
            .finally(() => setLoading(false));
    }, []);

    const handleReply = (contact) => {
        setSelectedContact(contact);
    };

    const sendReply = () => {
        if (!replyMessage.trim()) return;

        setSendingReply(true);
        axiosClient.post(`/contacts/${selectedContact.id}/reply`, { message: replyMessage })
            .then(() => {
                alert("Reply sent successfully!");
                setReplyMessage("");
                setSelectedContact(null);
            })
            .catch(() => {
                alert("Failed to send reply.");
            })
            .finally(() => setSendingReply(false));
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <EnvelopeIcon className="w-6 h-6" />
                Messages reçus
            </h1>

            <div className="overflow-x-auto bg-base-100 shadow rounded-xl">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Message</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {contacts.map(contact => (
                            <tr key={contact.id}>
                                <td className="font-medium">{contact.name}</td>
                                <td>{contact.email}</td>
                                <td className="max-w-xs truncate">{contact.message}</td>
                                <td>
                                    {contact.is_read ? (
                                        <span className="badge badge-success gap-1">
                                            <CheckIcon className="w-4 h-4" />
                                            Lu
                                        </span>
                                    ) : (
                                        <span className="badge badge-warning">Non lu</span>
                                    )}
                                </td>
                                <td>{new Date(contact.created_at).toLocaleDateString()}</td>
                                <td>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleReply(contact)}
                                    >
                                        Répondre
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedContact && (
                <div className="modal modal-open">
                    <div className="modal-box">
                        <h3 className="font-bold text-lg">Répondre à {selectedContact.name}</h3>
                        <textarea
                            className="textarea textarea-bordered w-full mt-4"
                            placeholder="Votre réponse..."
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                        ></textarea>
                        <div className="modal-action">
                            <button
                                className="btn btn-primary"
                                onClick={sendReply}
                                disabled={sendingReply}
                            >
                                {sendingReply ? "Envoi..." : "Envoyer"}
                            </button>
                            <button
                                className="btn"
                                onClick={() => setSelectedContact(null)}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}