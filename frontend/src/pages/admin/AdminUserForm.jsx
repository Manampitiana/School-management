import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

export default function AdminUserForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'student'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      await axiosClient.post('/admin/users', formData);
      toast.success('Utilisateur créé');
      navigate('/admin/users');
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        toast.error('Erreur');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Ajouter un utilisateur</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="form-control">
          <label className="label">Nom</label>
          <input
            type="text"
            name="name"
            className={`input input-bordered ${errors.name ? 'input-error' : ''}`}
            value={formData.name}
            onChange={handleChange}
            required
          />
          {errors.name && <span className="text-error text-sm">{errors.name[0]}</span>}
        </div>

        <div className="form-control">
          <label className="label">Email</label>
          <input
            type="email"
            name="email"
            className={`input input-bordered ${errors.email ? 'input-error' : ''}`}
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <span className="text-error text-sm">{errors.email[0]}</span>}
        </div>

        <div className="form-control">
          <label className="label">Mot de passe</label>
          <input
            type="password"
            name="password"
            className={`input input-bordered ${errors.password ? 'input-error' : ''}`}
            value={formData.password}
            onChange={handleChange}
            required
          />
          {errors.password && <span className="text-error text-sm">{errors.password[0]}</span>}
        </div>

        <div className="form-control">
          <label className="label">Confirmer mot de passe</label>
          <input
            type="password"
            name="password_confirmation"
            className="input input-bordered"
            value={formData.password_confirmation}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-control">
          <label className="label">Rôle</label>
          <select name="role" className="select select-bordered" value={formData.role} onChange={handleChange}>
            <option value="student">Élève</option>
            <option value="teacher">Enseignant</option>
            <option value="parent">Parent</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>

        <button type="submit" className={`btn btn-primary w-full ${loading ? 'loading' : ''}`} disabled={loading}>
          Créer
        </button>
      </form>
    </div>
  );
}