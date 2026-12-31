
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedRoute({ role }) {
    const userRole = useSelector((state) => state.auth.user?.role);
    const isAuthenticated = useSelector(
        (state) => state.auth.isAuthenticated
    );

    return isAuthenticated && userRole === role ? (
        <Outlet />
    ) : (
        <Navigate to="/" replace />
    );
}

export default ProtectedRoute;
