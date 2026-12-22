import Dashboard from "./features/readings/Dashboard"
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import App from "@/App";
import RootRedirect from "@/shared/guard/RouteRedirect";
import { authRoutes } from "@/features/auth/routes/AuthRoutes";
import "./index.css";
import RouteErrorBoundary from "./shared/guard/RouteErrorBoundary";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <RootRedirect />
      },
      { path: "dashboard", element: <Dashboard /> },
      ...authRoutes
    ]
  }
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);