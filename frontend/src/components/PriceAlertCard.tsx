import { useState } from 'react'
import { Link } from 'react-router'
import {
    getMatchingStores,
    deletePriceAlert,
    type PriceAlert,
    type MatchingStore
} from '../services/priceAlertService'

type PriceAlertCardProps = {
    alert: PriceAlert
    productName: string
    token: string
    onDeleted: (priceAlertId: number) => void
}

function PriceAlertCard({
                            alert,
                            productName,
                            token,
                            onDeleted
                        }: PriceAlertCardProps) {
    const [matches, setMatches] =
        useState<MatchingStore[] | null>(null)

    const [checking, setChecking] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function checkPrices() {
        setChecking(true)
        setError(null)
        setMatches(null)

        try {
            const stores = await getMatchingStores(
                token,
                alert.priceAlertId
            )

            setMatches(
                [...stores].sort(
                    (a, b) => a.currentPrice - b.currentPrice
                )
            )
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to check retailer prices.'
            )
        } finally {
            setChecking(false)
        }
    }

    async function removeAlert() {
        const confirmed = window.confirm(
            'Delete this price alert?'
        )

        if (!confirmed) return

        setDeleting(true)
        setError(null)

        try {
            await deletePriceAlert(
                token,
                alert.priceAlertId
            )

            onDeleted(alert.priceAlertId)

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to delete price alert.'
            )
        } finally {
            setDeleting(false)
        }
    }

    return (
        <article className="price-alert-card">
            <div className="price-alert-card-heading">
                <div>
                    <Link
                        to={`/products/${alert.productId}`}
                        className="price-alert-product-link"
                    >
                        <h3>{productName}</h3>
                    </Link>

                    <p className="price-alert-created">
                        Created{' '}
                        {new Date(alert.createdAt)
                            .toLocaleDateString()}
                    </p>
                </div>

                <div className="price-alert-target">
                    <span>Target Price</span>
                    <strong>
                        ${alert.targetPrice.toFixed(2)}
                    </strong>
                </div>
            </div>

            <div className="price-alert-actions">
                <button
                    type="button"
                    className="wishlist-create-button"
                    onClick={checkPrices}
                    disabled={checking || deleting}
                >
                    {checking
                        ? 'Checking...'
                        : matches === null
                            ? 'Check Prices'
                            : 'Check Again'}
                </button>

                <button
                    type="button"
                    className="wishlist-danger-button"
                    onClick={removeAlert}
                    disabled={checking || deleting}
                >
                    {deleting ? 'Deleting...' : 'Delete Alert'}
                </button>
            </div>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {!checking && matches !== null && (
                <div className="price-alert-results" role="status">

                    {matches.length === 0 ? (
                        <p className="price-alert-waiting">
                            No retailers currently meet your
                            target price.
                        </p>
                    ) : (
                        <>
                            <h4 className="price-alert-met">
                                Target price reached!
                            </h4>

                            {matches.map(store => (
                                <div
                                    className="price-alert-match"
                                    key={store.storeId}
                                >
                                    <span>{store.storeName}</span>

                                    <strong>
                                        ${store.currentPrice.toFixed(2)}
                                    </strong>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            )}
        </article>
    )
}

export default PriceAlertCard