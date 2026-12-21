import type { RouteObject } from "react-router-dom";


export const authRoutes: RouteObject[] = [
    {
        path: "/auth",
        element: <></>,
        children: [
            {
                path: "login",
                element: <></>
            },
            {
                path: "signup",
                element: <></>
            },
            {
                path: "forgot-password",
                element: <></>
            }
        ]
    }
];