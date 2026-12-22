import { useParams, Link, useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'

type Wishlist = {
    wishlistId: number
    wishlistName: string
    userId: number
}

type WishlistItem = {
    wishlistItemId: number
    wishlistId: number
    productId: number
    productName: string
}

function getErrorMessage(status: number): string {
    switch (status) {
        case 401:
            return 'Your session has expired. Please sign in again.'
        case 403:
            return 'You do not have access to this wishlist.'
        case 404:
            return 'The requested wishlist or item was not found.'
        default:
            return `Request failed (HTTP ${status}).`
    }
}

function WishlistDetailsPage() {
    const { wishlistId } = useParams<{ wishlistId: string }>()
    const { user, token } = useAuth()

    if (!user || !token) {
        return (
            <main className="wishlist-details-page">
                <div className="page-container">
                    <section className="wishlist-empty">
                        <h2>Sign in to view this wishlist</h2>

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

    if (!wishlistId || !/^[1-9]\d*$/.test(wishlistId)) {
        return (
            <main className="wishlist-details-page">
                <div className="page-container">
                    <h1>Invalid wishlist ID</h1>

                    <Link
                        to="/wishlist"
                        className="wishlist-browse-button"
                    >
                        Back to Wishlists
                    </Link>
                </div>
            </main>
        )
    }

    return (
        <WishlistDetailsContent
            key={`${token}-${wishlistId}`}
            wishlistId={wishlistId}
            token={token}
        />
    )
}

function WishlistDetailsContent({
                                    wishlistId,
                                    token
                                }: {
    wishlistId: string
    token: string
}) {
    const navigate = useNavigate()

    const [wishlist, setWishlist] = useState<Wishlist | null>(null)
    const [items, setItems] = useState<WishlistItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [actionError, setActionError] =
        useState<string | null>(null)

    const [pendingAction, setPendingAction] =
        useState<number | 'wishlist' | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        const options = {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal: controller.signal
        }

        async function loadWishlist() {
            try {
                const wishlistResponse = await fetch(
                    `/api/wishlists/${wishlistId}`,
                    options
                )

                if (!wishlistResponse.ok) {
                    throw new Error(
                        getErrorMessage(wishlistResponse.status)
                    )
                }

                const wishlistData: Wishlist =
                    await wishlistResponse.json()

                const itemsResponse = await fetch(
                    `/api/wishlists/${wishlistId}/items`,
                    options
                )

                if (!itemsResponse.ok) {
                    throw new Error(
                        getErrorMessage(itemsResponse.status)
                    )
                }

                const itemsData: WishlistItem[] =
                    await itemsResponse.json()

                if (!controller.signal.aborted) {
                    setWishlist(wishlistData)
                    setItems(itemsData)
                }
            } catch (error) {
                if (controller.signal.aborted) return

                setError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to load wishlist.'
                )
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadWishlist()

        return () => controller.abort()
    }, [wishlistId, token])

    async function removeItem(wishlistItemId: number) {
        setActionError(null)
        setPendingAction(wishlistItemId)

        try {
            const response = await fetch(
                `/api/wishlists/${wishlistId}/items/${wishlistItemId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (!response.ok) {
                throw new Error(getErrorMessage(response.status))
            }

            setItems(previousItems =>
                previousItems.filter(
                    item => item.wishlistItemId !== wishlistItemId
                )
            )
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : 'Failed to remove product.'
            )
        } finally {
            setPendingAction(null)
        }
    }

    async function deleteWishlist() {
        const confirmed = window.confirm(
            'Delete this wishlist and all of its saved items?'
        )

        if (!confirmed) return

        setActionError(null)
        setPendingAction('wishlist')

        try {
            const response = await fetch(
                `/api/wishlists/${wishlistId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (!response.ok) {
                throw new Error(getErrorMessage(response.status))
            }

            navigate('/wishlist')
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : 'Failed to delete wishlist.'
            )
        } finally {
            setPendingAction(null)
        }
    }

    return (
        <main className="wishlist-details-page">
            <div className="page-container">

                <div className="breadcrumb">
                    <Link to="/">Browse</Link>
                    <span>/</span>
                    <Link to="/wishlist">Wishlists</Link>
                    <span>/</span>
                    <span>
                        {wishlist?.wishlistName ?? 'Wishlist Details'}
                    </span>
                </div>

                {loading && (
                    <p className="status-message">
                        Loading wishlist...
                    </p>
                )}

                {error && (
                    <section className="wishlist-empty">
                        <h2>Unable to load wishlist</h2>
                        <p className="error-message" role="alert">
                            {error}
                        </p>

                        <Link
                            to="/wishlist"
                            className="wishlist-browse-button"
                        >
                            Back to Wishlists
                        </Link>
                    </section>
                )}

                {!loading && !error && wishlist && (
                    <>
                        <div className="wishlist-heading">
                            <div>
                                <h1>{wishlist.wishlistName}</h1>

                                <p>
                                    {items.length}{' '}
                                    {items.length === 1
                                        ? 'saved product'
                                        : 'saved products'}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="wishlist-danger-button"
                                disabled={pendingAction !== null}
                                onClick={deleteWishlist}
                            >
                                {pendingAction === 'wishlist'
                                    ? 'Deleting...'
                                    : 'Delete Wishlist'}
                            </button>
                        </div>

                        <div className="wishlist-divider" />

                        {actionError && (
                            <p
                                className="status-message error-message"
                                role="alert"
                            >
                                {actionError}
                            </p>
                        )}

                        {items.length === 0 && (
                            <section className="wishlist-empty">
                                <div className="wishlist-empty-icon">
                                    ♡
                                </div>

                                <h2>This wishlist is empty</h2>

                                <p>
                                    Browse products to find something
                                    you would like to save.
                                </p>

                                <Link
                                    to="/"
                                    className="wishlist-browse-button"
                                >
                                    Explore Products
                                </Link>
                            </section>
                        )}

                        <div className="wishlist-items-grid">
                            {items.map(item => (
                                <article
                                    key={item.wishlistItemId}
                                    className="wishlist-item-card"
                                >
                                    <Link
                                        to={`/products/${item.productId}`}
                                        className="wishlist-item-product-link"
                                    >
                                        <div className="wishlist-item-image">
                                            <span>◇</span>
                                        </div>

                                        <h3>{item.productName}</h3>

                                        <p>Compare store prices</p>
                                    </Link>

                                    <button
                                        type="button"
                                        className="wishlist-remove-button"
                                        disabled={pendingAction !== null}
                                        onClick={() =>
                                            removeItem(item.wishlistItemId)
                                        }
                                    >
                                        {pendingAction === item.wishlistItemId
                                            ? 'Removing...'
                                            : 'Remove Product'}
                                    </button>
                                </article>
                            ))}
                        </div>
                    </>
                )}

            </div>
        </main>
    )
}

export default WishlistDetailsPage