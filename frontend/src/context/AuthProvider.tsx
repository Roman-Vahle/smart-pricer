import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { User } from '../types/auth'
import { apiFetch } from '../services/apiFetch'

function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [checking, setChecking] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller
        function expired() {
            setUser(null)
            setError('Your session expired. Please sign in again.')
        }
        window.addEventListener('session-expired', expired)

        async function restore() {
            try {
                const response = await apiFetch('/api/users/me', { signal, cache: 'no-store' })
                if (response.status === 401 || response.status === 404) return
                if (!response.ok) throw new Error('Session check failed')
                const current: User = await response.json()
                if (!signal.aborted) setUser(current)
            } catch {
                if (!signal.aborted) setError('Could not check your account. Refresh to retry.')
            } finally {
                if (!signal.aborted) setChecking(false)
            }
        }
        void restore()
        return () => {
            controller.abort()
            window.removeEventListener('session-expired', expired)
        }
    }, [])

    function updateAccount(current: User | null) {
        setError('')
        setUser(current)
    }

    async function logout() {
        try {
            const response = await apiFetch('/api/users/logout', { method: 'POST' })
            if (!response.ok) throw new Error('Logout failed')
            setUser(null)
            setError('')
        } catch {
            setError('Could not confirm logout. Please try again.')
        }
    }

    if (checking) return <p role="status">Checking sign-in…</p>

    return (
        <AuthContext.Provider value={{ user, login: updateAccount, updateAccount, logout }}>
            {error && <p role="alert" className="auth-error">{error}</p>}
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
