import { Link } from 'react-router'

type ProductCardProps = {
    productId: number
    name: string
    type: string
}

function ProductCard({ productId, name, type }: ProductCardProps) {
    return (
        <Link
            to={`/products/${productId}`}
            className="product-card-link"
        >
            <article className="product-card">
        <article className="product-card">
            <div className="product-image">
                <span className="product-image-symbol">◇</span>
                <span className="product-image-label">
          SMART PRICER
        </span>
            </div>

            <div className="product-card-content">
        <span className="product-category">
          {type}
        </span>

                <h3>{name}</h3>

                <p className="product-description">
                    Explore this product and compare store prices.
                </p>

                <div className="product-card-bottom">
          <span className="price-pending">
            Price comparison coming soon
          </span>
                </div>
            </div>
        </article>
            </article>
        </Link>
    )
}

export default ProductCard
