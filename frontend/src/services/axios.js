import axios from 'axios';
import router from '../router/router';
import toast from 'react-hot-toast';

const axiosClient = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
});

axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const data   = error.response?.data;
        const currentPath = window.location.pathname;

        // ── 401 Unauthenticated ───────────────────────────────────────
        if (status === 401) {
            const publicPaths = ['/', '/login', '/register', '/forgot-password', '/contact'];
            const isPublic = publicPaths.includes(currentPath)
                || currentPath.startsWith('/verify-bulletin');

            if (!isPublic) {
                router.navigate("/login");
            }
            return Promise.reject(error);
        }

        // ── Raha efa ao /subscription-expired → tsy manao na inona na inona
        if (currentPath === '/subscription-expired') {
            return Promise.reject(error);
        }

        // ── 403 Subscription expirée ──────────────────────────────────
        if (status === 403 && data?.expired === true) {
            window.location.href = '/subscription-expired';
            return Promise.reject(error);
        }

        // ── 403 Plan limit ────────────────────────────────────────────
        if (status === 403 && data?.error === 'plan_limit_reached') {
            toast.error(data.message, { duration: 6000, icon: '🔒' });
            return Promise.reject(error);
        }

        // ── 403 Feature locked ────────────────────────────────────────
        if (status === 403 && data?.error === 'feature_locked') {
            toast.error(data.message, { duration: 6000, icon: '🔒' });
            router.navigate('/subscription-expired');
            return Promise.reject(error);
        }

        throw error;
    }
);

export default axiosClient;
