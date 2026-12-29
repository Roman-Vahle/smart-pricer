import { apiFetch } from './apiFetch'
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
    options: RequestInit = {}
): Promise<Response> {
    const response = await apiFetch(path, options)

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
    productId: number,
    targetPrice: number
): Promise<PriceAlert> {
    const response = await request('/api/price-alerts', {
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
    signal: AbortSignal
): Promise<PriceAlert[]> {
    const response = await request('/api/price-alerts/me', {
        signal
    })

    return response.json()
}

export async function getMatchingStores(
    priceAlertId: number
): Promise<MatchingStore[]> {
    const response = await request(
        `/api/price-alerts/${priceAlertId}/matching-stores`,
    )

    return response.json()
}

export async function deletePriceAlert(
    priceAlertId: number
): Promise<void> {
    await request(
        `/api/price-alerts/${priceAlertId}`,
        {
            method: 'DELETE'
        }
    )
}