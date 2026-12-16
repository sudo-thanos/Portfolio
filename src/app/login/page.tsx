"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Redirect if already authenticated
    if (isAuthenticated) {
        router.push("/dashboard");
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            await login(email, password);
            // router.push("/dashboard");
        } catch (err) {
            setError("Invalid credentials");
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main id="main" className="signin">
            <div className="signin__card">
                <Link href="/" className="signin__mark" aria-label="Daniel Udechukwu, home">
                    <Logo />
                </Link>

                <h1>Sign in</h1>
                <p className="signin__lead">
                    Enter your credentials to access the dashboard.
                </p>

                <form onSubmit={handleSubmit} className="form" noValidate={false}>
                    {error && (
                        <div className="alert alert--error" role="alert">
                            <p>
                                <strong>{error}.</strong> Check the email and
                                password and try again.
                            </p>
                        </div>
                    )}

                    <div className="field">
                        <label htmlFor="email" className="field__label">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input"
                            placeholder="yourmail@mail.com"
                            aria-invalid={error ? true : undefined}
                            required
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password" className="field__label">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input"
                            aria-invalid={error ? true : undefined}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        aria-busy={isLoading}
                        className="btn btn--primary btn--block"
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner" aria-hidden="true" />
                                Signing in
                            </>
                        ) : (
                            "Sign in"
                        )}
                    </button>
                </form>

                <Link href="/" className="link signin__back">
                    Back to the site
                </Link>
            </div>
        </main>
    );
}
