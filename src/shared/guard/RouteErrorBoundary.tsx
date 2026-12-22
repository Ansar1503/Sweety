import { isRouteErrorResponse, useRouteError } from "react-router-dom";

function RouteErrorBoundary() {
    const error = useRouteError();

    let status = 500;
    let message = "Something went wrong.";

    if (isRouteErrorResponse(error)) {
        status = error.status;
        message = error.status === 404
            ? "Page not found."
            : error.statusText || message;
    }

    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-4">
            <h1 className="text-6xl font-bold">{status}</h1>

            <p className="text-gray-500">{message}</p>

            <button
                onClick={() => window.location.assign("/")}
                className="rounded-md bg-black px-4 py-2 text-white"
            >
                Back to home
            </button>
        </main>
    );
}

export default RouteErrorBoundary;