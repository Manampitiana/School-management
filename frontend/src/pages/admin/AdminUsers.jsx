import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axiosClient.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error(error);
            toast.error('Erreur');
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (window.confirm('Supprimer cet utilisateur ?')) {
            try {
                await axiosClient.delete(`/admin/users/${id}`);
                toast.success('Utilisateur supprimé');
                fetchUsers();
            } catch (error) {
                console.error(error);
                toast.error('Erreur');
            }
        }
    };

    if (loading) return <div>Chargement...</div>;

    return (
        <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Gestion des utilisateurs</h1>
                <Link to="/admin/users/create" className="btn btn-primary">
                    + Nouvel utilisateur
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="table table-zebra">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.role}</td>
                                <td>
                                    <Link to={`/admin/users/${user.id}/edit`} className="btn btn-sm btn-ghost">
                                        Modifier
                                    </Link>
                                    <button onClick={() => deleteUser(user.id)} className="btn btn-sm btn-ghost text-error">
                                        Supprimer
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}