import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { createPriceAlert } from '../services/priceAlertService'

function CreatePriceAlert({
                              productId
                          }: {
    productId: number
}) {
    const { user, token } = useAuth()

    if (!user || !token) {
        return (
            <section className="price-alert-panel">
                <h2>Price Alert</h2>

                <p>Sign in to track your target price.</p>

                <Link
                    to="/login"
                    className="wishlist-browse-button"
                >
                    Sign In
                </Link>
            </section>
        )
    }

    return (
        <PriceAlertForm
            key={`${token}-${productId}`}
            productId={productId}
            token={token}
        />
    )
}

function PriceAlertForm({
                            productId,
                            token
                        }: {
    productId: number
    token: string
}) {
    const [targetPrice, setTargetPrice] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setError(null)
        setSuccess(false)

        const price = Number(targetPrice)

        if (
            !Number.isFinite(price) ||
            price < 0.01 ||
            Number(price.toFixed(2)) !== price
        ) {
            setError('Enter a valid target price of at least $0.01.')
            return
        }

        setSaving(true)

        try {
            await createPriceAlert(
                token,
                productId,
                price
            )

            setTargetPrice('')
            setSuccess(true)

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to create price alert.'
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="price-alert-panel">
            <h2>Price Alert</h2>

            <p>
                Set a target price and check which retailers
                meet your budget.
            </p>

            <form
                className="price-alert-form"
                onSubmit={handleSubmit}
            >
                <label htmlFor="target-price">
                    Target Price ($)
                </label>

                <input
                    id="target-price"
                    type="number"
                    placeholder="99.99"
                    min="0.01"
                    step="0.01"
                    value={targetPrice}
                    disabled={saving}
                    required
                    onChange={event => {
                        setTargetPrice(event.target.value)
                        setSuccess(false)
                        setError(null)
                    }}
                />

                <button
                    type="submit"
                    className="wishlist-create-button"
                    disabled={saving || !targetPrice}
                >
                    {saving
                        ? 'Creating Alert...'
                        : 'Create Price Alert'}
                </button>
            </form>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <div
                    className="wishlist-save-success"
                    role="status"
                >
                    <p>Price alert created successfully.</p>

                    <Link to="/price-alerts">
                        View Price Alerts
                    </Link>
                </div>
            )}
        </section>
    )
}

export default CreatePriceAlert