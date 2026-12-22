import { useState, type FormEvent } from "react";
import "./Login.css"
import { loginSchema } from "../schemas/LoginSchema";
import axiosinstance, {errorMessage,saveSession} from "@/shared/service/Axios";
import { Link, useNavigate } from "react-router-dom";

type LoginInputsError = {
    email: string,
    password: string
}

function Login() {
    const [errors, setErrors] = useState<LoginInputsError>({ email: "", password: "" })
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate()
    const [message,setMessage] = useState("")
    const [busy,setBusy] = useState(false)
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage("")
        const formData = new FormData(e.currentTarget)
        const InputData = {
            email: formData.get("email"),
            password: formData.get("password"),
            rememberMe: formData.has("rememberMe")
        }
        const parsedResult = loginSchema.safeParse(InputData)
        if (!parsedResult.success) {
            const fieldErrors = parsedResult.error.flatten().fieldErrors;
            setErrors({
                email: fieldErrors.email?.[0] ?? "",
                password: fieldErrors.password?.[0] ?? ""
            });
            return;
        }
        setErrors({ email: "", password: "" });
        setBusy(true)
        try {
            const {data} = await axiosinstance.post("/auth/login", parsedResult.data)
            saveSession(data, parsedResult.data.rememberMe)
            navigate("/dashboard",{replace:true})
        } catch(error) {
            setMessage(errorMessage(error))
        } finally {
            setBusy(false)
        }
    };

    return (
        <main className="flex min-h-svh items-center justify-center p-4">

            <section
                aria-labelledby="login-heading"
                className="login-card w-full max-w-md rounded-3xl p-6 sm:p-10"
            >
                <header className="mb-8 text-center">
                    <h1 id="login-heading" className="loginH1">
                        Log in to Sweety
                    </h1>

                    <p className="login-subtitle">
                        Please enter your details to log in.
                    </p>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 text-left"
                >
                    <div className="flex flex-col gap-2">
                        <label htmlFor="email">
                            Email address
                        </label>

                        <input
                            className="login-input"
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Enter your email address"
                            autoComplete="email"
                            required
                        />
                        {errors.email && <span className="text-red-500 mt-1">{errors.email}</span>}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                className="login-input w-full pr-16"
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />
                            {errors.password && <span className="text-red-500 mt-1">{errors.password}</span>}
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <label className="flex cursor-pointer items-center gap-2">
                            <input
                                type="checkbox"
                                name="rememberMe"
                                className="accent-violet-600"
                            />
                            Remember me
                        </label>

                    </div>

                    {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
                    <button
                        disabled={busy}
                        type="submit"
                        className="login-button"
                    >
                        Log in
                    </button>
                </form>

                <footer className="login-footer">
                    <p>
                        Don't have an account?{" "}
                        <Link to="/auth/signup" className="login-link">
                            Sign up 
                        </Link>
                    </p>
                </footer>
            </section>
        </main>
    );
}

export default Login;