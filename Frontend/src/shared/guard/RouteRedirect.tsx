import { getToken } from "@/shared/service/Axios"
import { Navigate } from "react-router-dom";

function RootRedirect() {
    const isAuthenticated = !!getToken();

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : <Navigate to="/auth/login" replace />;
}

export default RootRedirect;