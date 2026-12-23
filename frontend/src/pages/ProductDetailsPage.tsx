
import { useParams, Link } from 'react-router'
import { useEffect, useState } from 'react'
import AddToWishlist from '../components/AddToWishlist'
import PriceHistoryChart from '../components/PriceHistoryChart'
import CreatePriceAlert from '../components/CreatePriceAlert'

type ProductStore = {
    productStoreId: number
    productId: number
    productName: string
    storeId: number
    storeName: string
    price: number
}

type Product = {
    productId: number
    productName: string
    productType: string
}

function ProductDetailsPage() {
    const { productId } = useParams<{ productId: string }>()

    if (!productId || !/^[1-9]\d*$/.test(productId)) {
        return (
            <main className="product-details-page">
                <div className="page-container">
                    <div className="product-details-error">
                        <h1>Invalid product ID</h1>
                        <Link to="/" className="wishlist-browse-button">
                            Back to Browse
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <ProductDetailsContent
            key={productId}
            productId={productId}
        />
    )
}

function ProductDetailsContent({ productId }: { productId: string }) {

    const [product, setProduct] = useState<Product | null>(null)
    const [productLoading, setProductLoading] = useState(true)
    const [productError, setProductError] = useState<string | null>(null)

    const [storePrices, setStorePrices] = useState<ProductStore[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const sortedPrices = [...storePrices].sort(
        (a, b) => a.price - b.price
    )

    const lowestPrice = sortedPrices[0]?.price

    // Fetch store prices
    useEffect(() => {
        const controller = new AbortController()

        fetch(`/api/productStores/product/${productId}`, {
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
                    setStorePrices(data)
                }
            })
            .catch(error => {
                if (controller.signal.aborted) return

                console.error(error)
                setError('Failed to load store prices')
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            })

        return () => controller.abort()
    }, [productId])

    // Fetch product information
    useEffect(() => {
        const controller = new AbortController()

        fetch(`/api/products/${productId}`, {
            signal: controller.signal
        })
            .then(response => {
                if (response.status === 404) {
                    throw new Error('Product not found')
                }

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`)
                }

                return response.json()
            })
            .then(data => {
                if (!controller.signal.aborted) {
                    setProduct(data)
                }
            })
            .catch(error => {
                if (controller.signal.aborted) return

                console.error(error)
                setProductError(
                    error.message === 'Product not found'
                        ? 'Product not found'
                        : 'Failed to load product information'
                )
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setProductLoading(false)
                }
            })

        return () => controller.abort()
    }, [productId])

    return (
        <main className="product-details-page">
            <div className="page-container">

                <div className="breadcrumb">
                    <Link to="/">Browse</Link>
                    <span>/</span>
                    <span>{product?.productName ?? 'Product Details'}</span>
                </div>

                {productLoading && (
                    <p className="status-message">
                        Loading product information...
                    </p>
                )}

                {productError && (
                    <div className="product-details-error">
                        <h1>{productError}</h1>
                        <Link to="/" className="wishlist-browse-button">
                            Back to Browse
                        </Link>
                    </div>
                )}

                {!productLoading && !productError && product && (
                    <>
                        <div className="product-details-layout">

                            {/* Product image placeholder */}
                            <div className="product-details-image">
                                <div className="details-image-placeholder">
                                    <span className="details-image-symbol">◇</span>
                                    <span>PRODUCT IMAGE</span>
                                </div>
                            </div>

                            {/* Product information and pricing */}
                            <div className="product-details-info">

                                <div className="product-details-heading">
                  <span className="product-category">
                    {product.productType}
                  </span>

                                    <h1>{product.productName}</h1>

                                    <p className="product-details-description">
                                        Compare available retailer prices
                                        and find the best offer for this product.
                                    </p>
                                </div>

                                <section className="store-prices">
                                    <div className="store-prices-header">
                                        <h2>Compare Store Prices</h2>

                                        {!loading && !error && (
                                            <span className="store-count">
                        {storePrices.length}
                                                {' '}
                                                {storePrices.length === 1
                                                    ? 'retailer'
                                                    : 'retailers'}
                      </span>
                                        )}
                                    </div>

                                    {loading && (
                                        <p className="status-message">
                                            Loading prices...
                                        </p>
                                    )}

                                    {error && (
                                        <p className="status-message error-message">
                                            {error}
                                        </p>
                                    )}

                                    {!loading && !error &&
                                        sortedPrices.length === 0 && (
                                            <p className="status-message">
                                                No store prices available
                                                for this product yet.
                                            </p>
                                        )}

                                    {!loading && !error &&
                                        sortedPrices.map(store => (
                                            <div
                                                className="store-price-row"
                                                key={store.productStoreId}
                                            >
                                                <div className="store-details">
                          <span className="store-name">
                            {store.storeName}
                          </span>

                                                    {store.price === lowestPrice && (
                                                        <span className="lowest-price-label">
                              Lowest price
                            </span>
                                                    )}
                                                </div>

                                                <strong className="store-price">
                                                    ${store.price.toFixed(2)}
                                                </strong>
                                            </div>
                                        ))}
                                </section>

                                <AddToWishlist productId={product.productId} />
                                <CreatePriceAlert productId={product.productId} />

                                <p className="product-details-note">
                                    Prices reflect the latest values stored
                                    in Smart Pricer and may differ from
                                    retailer websites.
                                </p>

                            </div>

                        </div>

                        {!loading && !error && (
                            <PriceHistoryChart
                                key={product.productId}
                                stores={sortedPrices}
                            />
                        )}
                    </>
                )}

            </div>
        </main>
    )
}

export default ProductDetailsPage
