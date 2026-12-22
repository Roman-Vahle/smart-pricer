
import { Link } from 'react-router'

type WishlistCardProps = {
    wishlistId: number
    wishlistName: string
}

function WishlistCard({ wishlistId, wishlistName}: WishlistCardProps) {
    return (
        <Link
            to={`/wishlist/${wishlistId}`}
            className= "wishlist-card-link"
        >
            <article className="wishlist-card">
                <div className="wishlist-image">
                    <span className="wishlist-image-symbol">◇</span>
                    <span className="wishlist-image-label">
                        SMART PRICER
                    </span>
                </div>

                <div className="wishlist-card-content">
                    <h3>{wishlistName}</h3>
                    <span className="wishlist-card-action">
                     View wishlist →
                    </span>
                </div>

            </article>

        </Link>

    )
}

export default WishlistCard