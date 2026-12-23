import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import PriceAlertCard from '../components/PriceAlertCard'
import {
    getPriceAlerts,
    type PriceAlert
} from '../services/priceAlertService'

type ProductSummary = {
    productId: number
    productName: string
}

function PriceAlertsPage() {
    const { user, token } = useAuth()

    if (!user || !token) {
        return (
            <main className="price-alerts-page">
                <div className="page-container">
                    <section className="wishlist-empty">
                        <h2>Sign in to view your price alerts</h2>

                        <p>
                            Track products and check whether
                            your target prices have been reached.
                        </p>

                        <Link
                            to="/login"
                            className="wishlist-browse-button"
                        >
                            Sign In
                        </Link>
                    </section>
                </div>
            </main>
        )
    }

    return (
        <PriceAlertsContent
            key={token}
            token={token}
        />
    )
}

function PriceAlertsContent({
                                token
                            }: {
    token: string
}) {
    const [alerts, setAlerts] = useState<PriceAlert[]>([])
    const [products, setProducts] =
        useState<ProductSummary[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        async function loadAlerts() {
            try {
                const alertData = await getPriceAlerts(
                    token,
                    controller.signal
                )

                if (controller.signal.aborted) return

                setAlerts(alertData)

                const productResponse = await fetch(
                    '/api/products',
                    {
                        signal: controller.signal
                    }
                )

                if (productResponse.ok) {
                    const productData: ProductSummary[] =
                        await productResponse.json()

                    if (!controller.signal.aborted) {
                        setProducts(productData)
                    }
                }

            } catch (error) {
                if (controller.signal.aborted) return

                setError(
                    error instanceof Error
                        ? error.message
                        : 'Unable to load price alerts.'
                )
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadAlerts()

        return () => controller.abort()
    }, [token])

    function handleDeleted(priceAlertId: number) {
        setAlerts(previousAlerts =>
            previousAlerts.filter(
                alert => alert.priceAlertId !== priceAlertId
            )
        )
    }

    return (
        <main className="price-alerts-page">
            <div className="page-container">

                <div className="breadcrumb">
                    <Link to="/">Browse</Link>
                    <span>/</span>
                    Price Alerts
                </div>

                <div className="wishlist-heading">
                    <div>
                        <h1>Your Price Alerts</h1>
                        <p>
                            Track products and check which retailers
                            meet your target prices.
                        </p>
                    </div>

                    {!loading && !error && (
                        <span className="wishlist-count">
                            {alerts.length}{' '}
                            {alerts.length === 1
                                ? 'alert'
                                : 'alerts'}
                        </span>
                    )}
                </div>

                <div className="wishlist-divider" />

                {loading && (
                    <p className="status-message">
                        Loading price alerts...
                    </p>
                )}

                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {!loading && !error && alerts.length === 0 && (
                    <section className="wishlist-empty">
                        <h2>You have no price alerts yet</h2>

                        <p>
                            Browse products and set a target price
                            for something you're interested in.
                        </p>

                        <Link
                            to="/"
                            className="wishlist-browse-button"
                        >
                            Browse Products
                        </Link>
                    </section>
                )}

                {!loading && !error && alerts.length > 0 && (
                    <div className="price-alerts-grid">
                        {alerts.map(alert => {
                            const product = products.find(
                                product =>
                                    product.productId === alert.productId
                            )

                            return (
                                <PriceAlertCard
                                    key={alert.priceAlertId}
                                    alert={alert}
                                    productName={
                                        product?.productName ??
                                        `Product #${alert.productId}`
                                    }
                                    token={token}
                                    onDeleted={handleDeleted}
                                />
                            )
                        })}
                    </div>
                )}

            </div>
        </main>
    )
}

export default PriceAlertsPage