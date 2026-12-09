import type { LoginResponse } from '../types/auth'
import { useState, type SubmitEvent } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Link } from 'react-router'

function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const { login } = useAuth()

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        setSuccessMessage('')
        event.preventDefault()
        setError(null)
        setLoading(true)

        try {
            const response = await fetch('/api/users/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userEmail: email,
                    userPassword: password
                })
            })

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Invalid email or password')
                }

                throw new Error(`Login failed: ${response.status}`)
            }

            const data: LoginResponse = await response.json()
            login(data.user, data.token)
            setSuccessMessage(`Welcome back, ${data.user.userName}!`)

        } catch (error) {
            console.error(error)

            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to sign in'
            )
        }finally {
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-card">

                <div className="auth-heading">
                    <div className="auth-icon">◇</div>
                    <h1>Welcome back</h1>
                    <p>Sign in to your Smart Pricer account.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="login-email">Email address</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            autoComplete="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    {successMessage && (
                        <p className="auth-success">{successMessage}</p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account?{' '}
                    <Link to="/register">Create an account</Link>
                </p>

            </div>
        </main>
    )

}

export default LoginPage