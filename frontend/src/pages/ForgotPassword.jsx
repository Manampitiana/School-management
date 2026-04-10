import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosClient.post('/forgot-password', { email });
      toast.success('Email de réinitialisation envoyé !');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl font-bold text-center justify-center">
            Mot de passe oublié
          </h2>
          <p className="text-center text-sm mb-4">
            Saisissez votre email pour recevoir un lien de réinitialisation
          </p>
          <form onSubmit={handleSubmit}>
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <input
                type="email"
                placeholder="exemple@email.com"
                className="input input-bordered"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              Envoyer
            </button>
          </form>
          <div className="text-center mt-4">
            <Link to="/login" className="link link-primary">
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}