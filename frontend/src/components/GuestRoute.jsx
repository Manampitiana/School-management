import { Navigate } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

export default function GuestRoute({ children }) {
    // const { token } = useStateContext();
    // if (token) {
    //     return <Navigate to="/" replace />;
    // }
    // return children;
    const { userToken, currentUser } = useStateContext();
  
    if (userToken) {
        // Redirect ho dashboard selon rôle
        const dashboards = {
        admin:   '/admin',
        teacher: '/teacher/absences',
        student: '/student/dashboard',
        parent:  '/parent/dashboard',
        };
        return <Navigate to={dashboards[currentUser?.role] ?? '/admin'} replace />;
    }
    
    return children;
}