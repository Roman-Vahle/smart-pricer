type Csrf = { headerName: string; token: string }

async function getCsrf(): Promise<Csrf> {
    const response = await fetch('/api/csrf', {
        credentials: 'same-origin',
        cache: 'no-store'
    })
    if (!response.ok) throw new Error('Could not initialize request security.')
    const data = await response.json()
    if (!data?.headerName || !data?.token) throw new Error('Invalid CSRF response.')
    return data
}

// Share simultaneous requests, but never reuse a token across login or logout.
let pending: Promise<Csrf> | undefined

export async function apiFetch(path: string, options: RequestInit = {}) {
    if (!path.startsWith('/api/')) throw new Error('Expected a local API path.')
    const method = (options.method ?? 'GET').toUpperCase()
    const headers = new Headers(options.headers)
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        pending ??= getCsrf().finally(() => { pending = undefined })
        const csrf = await pending
        headers.set(csrf.headerName, csrf.token)
    }

    const response = await fetch(path, {
        ...options, headers, credentials: 'same-origin', redirect: 'error'
    })
    if (response.status === 401 && path !== '/api/users/login' &&
        (path !== '/api/users/me' || method !== 'GET') && !options.signal?.aborted) {
        window.dispatchEvent(new Event('session-expired'))
    }
    return response
}
