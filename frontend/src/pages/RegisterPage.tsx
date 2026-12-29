import { apiFetch } from '../services/apiFetch'
import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'

function RegisterPage() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setError(null)
        setLoading(true)

        try {

            const response = await apiFetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userName: name,
                    userEmail: email,
                    userPassword: password
                })
            })

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error('An account with this email already exists')
                }

                if (response.status === 400) {
                    throw new Error('Please check your registration information')
                }

                throw new Error(`Registration failed: ${response.status}`)
            }

            // Registration successful
            navigate('/login')

        } catch (error) {
            console.error(error)

            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to create account'
            )
        } finally {
            setLoading(false)
        }
    }


    return (
        <main className="auth-page">
            <div className="auth-card">

                <div className="auth-heading">
                    <div className="auth-icon">◇</div>
                    <h1>Create an account</h1>
                    <p>Start tracking products and comparing prices.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="register-name">Username</label>
                        <input
                            id="register-name"
                            type="text"
                            placeholder="Choose a username"
                            autoComplete="username"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-email">Email address</label>
                        <input
                            id="register-email"
                            type="email"
                            placeholder="Enter your email"
                            autoComplete="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            placeholder="Create a password"
                            autoComplete="new-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            minLength={8}
                            required
                        />
                        <span className="auth-hint">
            Must be at least 8 characters.
          </span>
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account?{' '}
                    <Link to="/login">Sign In</Link>
                </p>

            </div>
        </main>
    )

}

export default RegisterPage