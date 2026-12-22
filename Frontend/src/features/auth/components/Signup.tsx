import { useState, type FormEvent } from "react";
import {
    signupSchema,
    type SignupInputs
} from "../schemas/SignupSchema";
import "./Login.css";
import axiosinstance, {errorMessage,saveSession} from "@/shared/service/Axios";
import { Link, useNavigate } from "react-router-dom";


type SignupInputsError = Partial<
    Record<keyof SignupInputs, string[]>
>;

function Signup() {
    const [errors, setErrors] = useState<SignupInputsError>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const navigate = useNavigate()
    const [message,setMessage] = useState("")
    const [busy,setBusy] = useState(false)
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage("")

        const formData = new FormData(e.currentTarget);
        const inputData = {
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
            confirmPassword: formData.get("confirmPassword")
        }
        const parsedResult = signupSchema.safeParse(inputData);

        if (!parsedResult.success) {
            setErrors(parsedResult.error.flatten().fieldErrors);
            return;
        }
        setErrors({});
        setBusy(true)
        try {
            const {data} = await axiosinstance.post("/auth/signup", parsedResult.data)
            saveSession(data)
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
                aria-labelledby="signup-heading"
                className="login-card w-full max-w-md rounded-3xl p-6 sm:p-10"
            >
                <header className="mb-8 text-center">
                    <h1 id="signup-heading" className="loginH1">
                        Create an account.
                    </h1>

                    <p className="login-subtitle">
                        Please enter your details to get started.
                    </p>
                </header>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col gap-5 text-left"
                >

                    {/* Full name */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="name">
                            Full name
                        </label>

                        <input
                            className="login-input"
                            id="name"
                            name="name"
                            type="text"
                            placeholder="Enter your full name"
                            autoComplete="name"
                            aria-invalid={!!errors.name}
                            required
                        />

                        {errors.name && (
                            <p className="text-xs text-red-500">
                                {errors.name[0]}
                            </p>
                        )}
                    </div>

                    {/* Email */}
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
                            aria-invalid={!!errors.email}
                            required
                        />

                        {errors.email && (
                            <p className="text-xs text-red-500">
                                {errors.email[0]}
                            </p>
                        )}
                    </div>

                    {/* Password */}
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
                                placeholder="Create a password"
                                autoComplete="new-password"
                                aria-invalid={!!errors.password}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(prev => !prev)}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {errors.password && (
                            <p className="text-xs text-red-500">
                                {errors.password[0]}
                            </p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="confirmPassword">
                            Confirm password
                        </label>

                        <div className="relative">
                            <input
                                className="login-input w-full pr-16"
                                id="confirmPassword"
                                name="confirmPassword"
                                type={
                                    showConfirmPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                aria-invalid={!!errors.confirmPassword}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(prev => !prev)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirmation password"
                                        : "Show confirmation password"
                                }
                            >
                                {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {errors.confirmPassword && (
                            <p className="text-xs text-red-500">
                                {errors.confirmPassword[0]}
                            </p>
                        )}
                    </div>

                    {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
                    <button
                        disabled={busy}
                        type="submit"
                        className="login-button"
                    >
                        Sign up
                    </button>

                </form>

                <footer className="login-footer">
                    <p>
                        Already have an account?{" "}
                        <Link to="/auth/login" className="login-link">
                            Log in
                        </Link>
                    </p>
                </footer>

            </section>
        </main>
    );
}

export default Signup;