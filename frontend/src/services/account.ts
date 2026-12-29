import { apiFetch } from './apiFetch'
import type { User } from '../types/auth'

async function change(method: 'PUT' | 'DELETE', path: string, body?: Record<string, string>) {
    const response = await apiFetch(path, body ? {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    } : { method })

    if (response.ok) return response
    if (response.status === 409) throw new Error('That email is already in use.')
    if (response.status === 403) throw new Error('Refresh the page and try again.')
    if (response.status === 401) throw new Error('Please sign in again.')
    if (response.status === 404) throw new Error('Account unavailable. Sign in again.')
    if (response.status === 400) {
        const details = await response.json().catch(() => null)
        throw new Error(details?.message || 'Check the information you entered.')
    }
    throw new Error('Could not confirm the change. Refresh to check your account.')
}

export async function saveProfile(userName: string, userEmail: string): Promise<User> {
    const response = await change('PUT', '/api/users/me', { userName, userEmail })
    return response.json()
}

export async function changePassword(currentPassword: string, newPassword: string) {
    await change('PUT', '/api/users/me/password', { currentPassword, newPassword })
}

export async function deleteAccount(currentPassword: string) {
    await change('DELETE', '/api/users/me', { currentPassword })
}
