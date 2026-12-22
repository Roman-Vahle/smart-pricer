
import { Link } from 'react-router'
import { useState, useEffect, type FormEvent } from 'react'
import { useAuth } from '../hooks/useAuth'
import WishlistCard from "../components/WishlistCard.tsx";


type Wishlist = {
    wishlistId: number
    wishlistName: string
    userId: number
}

function WishlistPage() {
    const { user, token } = useAuth()

    if (!user || !token) {
        return (
            <main className="wishlist-page">
                <div className="page-container">
                    <div className="breadcrumb">
                        Home <span>/</span> Wishlist
                    </div>

                    <section className="wishlist-empty">
                        <div className="wishlist-empty-icon">
                            ♡
                        </div>

                        <h2>Sign in to view your wishlists</h2>

                        <p>
                            Sign in to save products and
                            keep track of their prices.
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
        <WishlistContent
            key={token}
            token={token}
        />
    )
}

function WishlistContent({ token }: { token: string }) {
    const [wishlists, setWishlists] = useState<Wishlist[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [wishlistName, setWishlistName] = useState('')
    const [creating, setCreating] = useState(false)
    const [createError, setCreateError] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        fetch('/api/wishlists/me', {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`)
                }

                return response.json()
            })
            .then(data => {
                if (!controller.signal.aborted) {
                    setWishlists(data)
                }
            })
            .catch(error => {
                if (controller.signal.aborted) return

                console.error(error)
                setError('Failed to load wishlists')
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            })

        return () => controller.abort()
    }, [token])

    async function createWishlist(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setCreateError(null)

        const name = wishlistName.trim()

        if (!name || name.length > 20) {
            setCreateError('Enter a wishlist name between 1 and 20 characters.')
            return
        }

        setCreating(true)

        try {
            const response = await fetch('/api/wishlists', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    wishlistName: name
                })
            })

            if (response.status === 401) {
                throw new Error('Your session has expired. Please sign in again.')
            }

            if (response.status === 400) {
                throw new Error('Invalid wishlist name.')
            }

            if (!response.ok) {
                throw new Error(`Unable to create wishlist (HTTP ${response.status}).`)
            }

            const createdWishlist: Wishlist = await response.json()

            setWishlists(previousWishlists => [
                ...previousWishlists,
                createdWishlist
            ])

            setWishlistName('')

        } catch (error) {
            setCreateError(
                error instanceof Error
                    ? error.message
                    : 'Failed to create wishlist.'
            )
        } finally {
            setCreating(false)
        }
    }

    return (
        <main className="wishlist-page">
            <div className="page-container">

                <div className="breadcrumb">
                    Home <span>/</span> Wishlist
                </div>

                <div className="wishlist-heading">
                    <div>
                        <h1>Your wishlists</h1>
                        <p>
                            Save products you love and
                            keep track of their prices.
                        </p>
                    </div>

                    {!loading && !error && (
                        <span className="wishlist-count">
                            {wishlists.length}{' '}
                            {wishlists.length === 1
                                ? 'wishlist'
                                : 'wishlists'}
                        </span>
                    )}
                </div>

                <div className="wishlist-divider" />
                {!loading && !error && (
                    <form
                        className="wishlist-create-form"
                        onSubmit={createWishlist}
                    >
                        <div className="wishlist-create-field">
                            <label htmlFor="wishlist-name">
                                Wishlist Name
                            </label>

                            <input
                                id="wishlist-name"
                                type="text"
                                placeholder="e.g. Gaming Setup"
                                value={wishlistName}
                                onChange={event =>
                                    setWishlistName(event.target.value)
                                }
                                maxLength={20}
                                required
                                disabled={creating}
                            />
                        </div>

                        <button
                            type="submit"
                            className="wishlist-create-button"
                            disabled={creating || !wishlistName.trim()}
                        >
                            {creating ? 'Creating...' : '+ Create Wishlist'}
                        </button>

                        {createError && (
                            <p
                                className="wishlist-create-error error-message"
                                role="alert"
                            >
                                {createError}
                            </p>
                        )}
                    </form>
                )}

                {loading && (
                    <p className="status-message">
                        Loading wishlists...
                    </p>
                )}

                {error && (
                    <p className="status-message error-message">
                        {error}
                    </p>
                )}

                {!loading && !error && wishlists.length > 0 && (
                    <div className="wishlist-grid">
                        {wishlists.map(wishlist => (
                            <WishlistCard
                                key={wishlist.wishlistId}
                                wishlistId={wishlist.wishlistId}
                                wishlistName={wishlist.wishlistName}
                            />
                        ))}
                    </div>
                )}

                {!loading && !error &&
                    wishlists.length === 0 && (
                        <section className="wishlist-empty">
                            <div className="wishlist-empty-icon">
                                ♡
                            </div>

                            <h2>You have no wishlists yet</h2>

                            <p>
                                Start exploring products
                                you want to save.
                            </p>

                            <Link
                                to="/"
                                className="wishlist-browse-button"
                            >
                                Explore products
                            </Link>
                        </section>
                    )}
            </div>
        </main>
    )
}

export default WishlistPage
