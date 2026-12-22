import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'

type Wishlist = {
    wishlistId: number
    wishlistName: string
    userId: number
}

function AddToWishlist({ productId }: { productId: number }) {
    const { user, token } = useAuth()

    if (!user || !token) {
        return (
            <section className="add-to-wishlist">
                <h2>Save to Wishlist</h2>

                <p>Sign in to save and track this product.</p>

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
        <AddToWishlistContent
            key={`${token}-${productId}`}
            productId={productId}
            token={token}
        />
    )
}

function AddToWishlistContent({
                                  productId,
                                  token
                              }: {
    productId: number
    token: string
}) {
    const [wishlists, setWishlists] = useState<Wishlist[]>([])
    const [selectedWishlistId, setSelectedWishlistId] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [saveError, setSaveError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        async function loadWishlists() {
            try {
                const response = await fetch('/api/wishlists/me', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    signal: controller.signal
                })

                if (response.status === 401) {
                    throw new Error('Your session has expired. Please sign in again.')
                }

                if (!response.ok) {
                    throw new Error(`Failed to load wishlists (HTTP ${response.status}).`)
                }

                const data: Wishlist[] = await response.json()

                if (!controller.signal.aborted) {
                    setWishlists(data)
                }
            } catch (error) {
                if (controller.signal.aborted) return

                setError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to load wishlists.'
                )
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadWishlists()

        return () => controller.abort()
    }, [token])

    async function addProduct(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSaveError(null)
        setSuccess(null)

        if (!selectedWishlistId) {
            setSaveError('Please select a wishlist.')
            return
        }

        setSaving(true)

        try {
            const response = await fetch(
                `/api/wishlists/${selectedWishlistId}/items`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId: productId
                    })
                }
            )

            if (response.status === 409) {
                throw new Error('This product is already in that wishlist.')
            }

            if (response.status === 401) {
                throw new Error('Your session has expired. Please sign in again.')
            }

            if (response.status === 403) {
                throw new Error('You do not have access to this wishlist.')
            }

            if (response.status === 404) {
                throw new Error('The wishlist or product was not found.')
            }

            if (!response.ok) {
                throw new Error(`Unable to save product (HTTP ${response.status}).`)
            }

            const selectedWishlist = wishlists.find(
                wishlist =>
                    wishlist.wishlistId === Number(selectedWishlistId)
            )

            setSuccess(
                `Product added to ${selectedWishlist?.wishlistName ?? 'your wishlist'}.`
            )

        } catch (error) {
            setSaveError(
                error instanceof Error
                    ? error.message
                    : 'Failed to save product.'
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="add-to-wishlist">
            <h2>Save to Wishlist</h2>

            {loading && (
                <p className="status-message">
                    Loading wishlists...
                </p>
            )}

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {!loading && !error && wishlists.length === 0 && (
                <>
                    <p>You haven't created any wishlists yet.</p>

                    <Link
                        to="/wishlist"
                        className="wishlist-browse-button"
                    >
                        Create a Wishlist
                    </Link>
                </>
            )}

            {!loading && !error && wishlists.length > 0 && (
                <form
                    className="add-to-wishlist-form"
                    onSubmit={addProduct}
                >
                    <label htmlFor="select-wishlist">
                        Choose a wishlist
                    </label>

                    <select
                        id="select-wishlist"
                        value={selectedWishlistId}
                        onChange={event => {
                            setSelectedWishlistId(event.target.value)
                            setSuccess(null)
                            setSaveError(null)
                        }}
                        disabled={saving}
                        required
                    >
                        <option value="">
                            Select a wishlist
                        </option>

                        {wishlists.map(wishlist => (
                            <option
                                key={wishlist.wishlistId}
                                value={wishlist.wishlistId}
                            >
                                {wishlist.wishlistName}
                            </option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        className="wishlist-create-button"
                        disabled={!selectedWishlistId || saving}
                    >
                        {saving ? 'Saving...' : 'Add to Wishlist'}
                    </button>
                </form>
            )}

            {saveError && (
                <p className="error-message" role="alert">
                    {saveError}
                </p>
            )}

            {success && (
                <div className="wishlist-save-success" role="status">
                    <p>{success}</p>

                    <Link to={`/wishlist/${selectedWishlistId}`}>
                        View Wishlist
                    </Link>
                </div>
            )}
        </section>
    )
}

export default AddToWishlist