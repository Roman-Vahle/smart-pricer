export type PriceAlert = {
    priceAlertId: number
    userId: number
    productId: number
    targetPrice: number
    createdAt: string
}

export type MatchingStore = {
    storeId: number
    storeName: string
    currentPrice: number
}

async function request(
    path: string,
    token: string,
    options: RequestInit = {}
): Promise<Response> {
    const headers = new Headers(options.headers)

    headers.set('Authorization', `Bearer ${token}`)

    const response = await fetch(path, {
        ...options,
        headers
    })

    if (response.status === 401) {
        throw new Error('Your session has expired. Please sign in again.')
    }

    if (response.status === 403) {
        throw new Error('You do not have permission to perform this action.')
    }

    if (response.status === 404) {
        throw new Error('The requested product or price alert was not found.')
    }

    if (response.status === 400) {
        throw new Error('Invalid price alert information.')
    }

    if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status}).`)
    }

    return response
}

export async function createPriceAlert(
    token: string,
    productId: number,
    targetPrice: number
): Promise<PriceAlert> {
    const response = await request('/api/price-alerts', token, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            productId,
            targetPrice
        })
    })

    return response.json()
}

export async function getPriceAlerts(
    token: string,
    signal: AbortSignal
): Promise<PriceAlert[]> {
    const response = await request('/api/price-alerts/me', token, {
        signal
    })

    return response.json()
}

export async function getMatchingStores(
    token: string,
    priceAlertId: number
): Promise<MatchingStore[]> {
    const response = await request(
        `/api/price-alerts/${priceAlertId}/matching-stores`,
        token
    )

    return response.json()
}

export async function deletePriceAlert(
    token: string,
    priceAlertId: number
): Promise<void> {
    await request(
        `/api/price-alerts/${priceAlertId}`,
        token,
        {
            method: 'DELETE'
        }
    )
}