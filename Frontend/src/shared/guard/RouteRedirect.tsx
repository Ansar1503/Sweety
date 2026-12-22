import { Navigate } from "react-router-dom";

function RootRedirect() {
    const isAuthenticated = false;

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : <Navigate to="/auth/login" replace />;
}

export default RootRedirect;