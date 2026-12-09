
import { Link } from 'react-router'

function WishlistPage() {
    return (
        <main className="wishlist-page">
            <div className="page-container">

                <div className="breadcrumb">
                    Home <span>/</span> Wishlist
                </div>

                <div className="wishlist-heading">
                    <div>
                        <h1>Your wishlist</h1>
                        <p>
                            Save products you love and keep track
                            of their prices.
                        </p>
                    </div>

                    <span className="wishlist-count">
            0 saved
          </span>
                </div>

                <div className="wishlist-divider" />

                <section className="wishlist-empty">
                    <div className="wishlist-empty-icon">
                        ♡
                    </div>

                    <h2>Your wishlist is empty</h2>

                    <p>
                        Start exploring products and save your
                        favorites to track their prices in one place.
                    </p>

                    <Link to="/" className="wishlist-browse-button">
                        Explore products
                    </Link>
                </section>

            </div>
        </main>
    )
}

export default WishlistPage
