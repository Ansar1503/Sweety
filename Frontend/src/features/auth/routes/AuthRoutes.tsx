import App from "@/App";
import Login from "@/features/auth/components/Login";
import Signup from "@/features/auth/components/Signup";
import type { RouteObject } from "react-router-dom";


export const authRoutes: RouteObject[] = [
    {
        path: "auth",
        element: <App />,
        children: [
            {
                path: "login",
                element: <Login />
            },
            {
                path: "signup",
                element: <Signup />
            },
            {
                path: "forgot-password",
                element: <></>
            }
        ]
    }
];