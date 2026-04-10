import { Navigate } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';

export default function ProtectedRoute({ children, role }) {
    const { userToken, currentUser } = useStateContext();

    // Raha tsy tafiditra dia alefa any login
    if (!userToken) {
        return <Navigate to="/login" replace />;
    }

    // Raha misy role voatondro, fa tsy mifanaraka amin'ny currentUser.role → redirect home
    if (role && currentUser?.role !== role) {
        return <Navigate to="/" replace />;
    }

    return children;
}