import { createBrowserRouter, Navigate } from "react-router-dom";
import DefaultLayout from "../components/DefaultLayout";
import GuestLayout from "../components/GuestLayout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Students from "../pages/admin/Students";
import Teachers from "../pages/admin/Teachers";
import Classes from "../pages/admin/Classes";
import Home from "../pages/Home";
import GuestRoute from "../components/GuestRoute";
import ForgotPassword from "../pages/ForgotPassword";
import Profile from "../pages/Profile";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLayout from "../components/admin/AdminLayout";
import Parents from "../pages/admin/Parents";
import MyGrades from "../pages/students/MyGrades";
import MySchedule from "../pages/students/MySchedule";
import AdminSchedule from "../pages/admin/AdminSchedule";
import AdminGrades from "../pages/admin/AdminGrades";
import MyChildren from "../pages/parents/MyChildren";
import ChildrenGrades from "../pages/parents/ChildrenGrades";
import ChildrenSchedule from "../pages/parents/ChildrenSchedule";
import MyClasse from "../pages/students/MyClasse";
import MyClasses from "../pages/teachers/MyClasses";
import MyStudents from "../pages/teachers/MyStudents";
import ManageGrades from "../pages/teachers/ManageGrades";
import AdminSettings from "../pages/admin/AdminSettings";
import AdminBulletins from "../pages/admin/Adminbulletins";
import TeacherBulletins from "../pages/teachers/Teacherbulletins";
import StudentBulletin from "../pages/students/Studentbulletin";
import ParentBulletin from "../pages/parents/Parentbulletin";
import AcademicYears from "../pages/admin/AcademicYears";
import VerifyBulletin from "../pages/public/VerifyBulletin";
import AdminFinance from "../pages/admin/AdminFinance";
import ParentFinance from "../pages/parents/ParentFinance";
import AdminFees from "../pages/admin/AdminFees";
import AdminPayments from "../pages/admin/AdminPayments";
import ParentDashboard from "../pages/parents/Parentdashboard";
import StudentDashboard from "../pages/students/Studentdashboard";
import AdminAbsences from "../pages/admin/AdminAbsences";
import ParentAbsences from "../pages/parents/ParentAbsences";
import StudentAbsences from "../pages/students/StudentAbsences";
import TeacherAbsences from "../pages/teachers/TeacherAbsences";

// ── SUPERADMIN imports ────────────────────────────────────────────────────────
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import SuperAdminDashboard from "../pages/superadmin/SuperAdminDashboard";
import SuperAdminSchools from "../pages/superadmin/SuperAdminSchools";   // ← VAOVAO
import SuperAdminRevenue from "../pages/superadmin/SuperAdminRevenue";   // ← VAOVAO
import SuperAdminUpgradeRequests from "../pages/superadmin/SuperAdminUpgradeRequests";
import SuperAdminPlans from "../pages/superadmin/SuperAdminPlans";
import SubscriptionExpired from "../pages/SubscriptionExpired";
import SubscriptionGuard from "../components/SubscriptionGuard";
import AdminStatistics from "../pages/admin/AdminStatistics";
import ResetPassword from "../pages/ResetPassword";
import Contact from "../pages/Contact";
import Faq from "../pages/Faq";
import FaqManager from "../pages/admin/FaqManager";
import Contacts from "../pages/admin/Contacts";
import VerifyEmail from "../pages/VerifyEmail";

const router = createBrowserRouter([
    // ── Guest routes ──────────────────────────────────────────────────────────
    {
        element: <GuestLayout />,
        children: [
            { path: '/login', element: <GuestRoute><Login /></GuestRoute> },
            { path: '/register', element: <GuestRoute><Register /></GuestRoute> },
            { path: '/verify-email', element: <GuestRoute><VerifyEmail /></GuestRoute> },
            { path: '/forgot-password', element: <GuestRoute><ForgotPassword /></GuestRoute> },
            { path: '/reset-password', element: <GuestRoute><ResetPassword /></GuestRoute> },
            
        ]
    },

    // ── SUPER ADMIN routes ────────────────────────────────────────────────────
    {
        path: '/superadmin',
        element: <ProtectedRoute role="superadmin"><SuperAdminLayout /></ProtectedRoute>,
        children: [
            { index: true, element: <SuperAdminDashboard /> },
            { path: 'schools', element: <SuperAdminSchools /> },
            { path: 'revenue', element: <SuperAdminRevenue /> },
            { path: 'upgrade-requests', element: <SuperAdminUpgradeRequests /> },
            { path: 'plans', element: <SuperAdminPlans /> },
        ],
    },

    // ── Public + student/parent/teacher routes ────────────────────────────────
    {
        path: '/',
        element: <DefaultLayout />,
        children: [
            { index: true, element: <Home /> },
            { path: '/profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },


            // Student
            { path: '/my-grades', element: <ProtectedRoute role="student"><MyGrades /></ProtectedRoute> },
            { path: '/my-schedule', element: <ProtectedRoute role="student"><MySchedule /></ProtectedRoute> },
            { path: '/my-classe', element: <ProtectedRoute role="student"><MyClasse /></ProtectedRoute> },
            { path: '/bulletin', element: <ProtectedRoute role="student"><StudentBulletin /></ProtectedRoute> },
            { path: '/student-absances', element: <ProtectedRoute role="student"><StudentAbsences /></ProtectedRoute> },
            { path: '/student-dashboard', element: <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute> },

            // Parent
            { path: '/my-children', element: <ProtectedRoute role="parent"><MyChildren /></ProtectedRoute> },
            { path: '/children-grades', element: <ProtectedRoute role="parent"><ChildrenGrades /></ProtectedRoute> },
            { path: '/children-schedule', element: <ProtectedRoute role="parent"><ChildrenSchedule /></ProtectedRoute> },
            { path: '/children-bulletins', element: <ProtectedRoute role="parent"><ParentBulletin /></ProtectedRoute> },
            { path: '/my-finance', element: <ProtectedRoute role="parent"><ParentFinance /></ProtectedRoute> },
            { path: '/parent-absances', element: <ProtectedRoute role="parent"><ParentAbsences /></ProtectedRoute> },
            { path: '/parent-dashboard', element: <ProtectedRoute role="parent"><ParentDashboard /></ProtectedRoute> },

            // Teacher
            { path: '/my-classes', element: <ProtectedRoute role="teacher"><MyClasses /></ProtectedRoute> },
            { path: '/my-students', element: <ProtectedRoute role="teacher"><MyStudents /></ProtectedRoute> },
            { path: '/grades-manage', element: <ProtectedRoute role="teacher"><ManageGrades /></ProtectedRoute> },
            { path: '/bulletins', element: <ProtectedRoute role="teacher"><TeacherBulletins /></ProtectedRoute> },
            { path: '/my-student-absances', element: <ProtectedRoute role="teacher"><TeacherAbsences /></ProtectedRoute> },

            // Misc
            { path: '/dashboard', element: <Navigate to="/" /> },
            { path: '/verify-bulletin/:hash', element: <VerifyBulletin /> },

            //Footer
            { path: '/contact', element: <Contact /> },
            //Faq
            { path: '/faq', element: <ProtectedRoute><Faq /></ProtectedRoute> },
        ]
    },

    // ── Admin routes ──────────────────────────────────────────────────────────
    {
        path: '/admin',
        element: <ProtectedRoute role="admin">
            <SubscriptionGuard>
                <AdminLayout />
            </SubscriptionGuard>
        </ProtectedRoute>,
        children: [
            { index: true, element: <AdminDashboard /> },
            { path: 'students', element: <Students /> },
            { path: 'parents', element: <Parents /> },
            { path: 'teachers', element: <Teachers /> },
            { path: 'classes', element: <Classes /> },
            { path: 'profile', element: <Profile /> },
            { path: 'schedules', element: <AdminSchedule /> },
            { path: 'grades', element: <AdminGrades /> },
            { path: 'settings', element: <AdminSettings /> },
            { path: 'bulletins', element: <AdminBulletins /> },
            { path: 'academic-years', element: <AcademicYears /> },
            { path: 'fees', element: <AdminFees /> },
            { path: 'payments', element: <AdminPayments /> },
            { path: 'finance', element: <AdminFinance /> },
            { path: 'absances', element: <AdminAbsences /> },
            { path: 'statistics', element: <AdminStatistics /> },
            { path: 'faqs', element: <FaqManager /> },
            { path: 'contacts', element: <Contacts /> },
        ],
    },

    { path: '/subscription-expired', element: <SubscriptionExpired /> },

    
]);

export default router;