
import { useState, useEffect } from 'react'
import ProductCard from '../components/ProductCard'

type Product = {
    productId: number
    productName: string
    productType: string
}

function BrowsePage() {
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    useEffect(() => {
        fetch('/api/products')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`)
                }
                return response.json()
            })
            .then(data => setProducts(data))
            .catch(error => {
                console.error(error)
                setError('Failed to load products')
            })
            .finally(() => setLoading(false))
    }, [])

    const categories = [
        'All',
        ...new Set(products.map(product => product.productType))
    ]

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.productName
            .toLowerCase()
            .includes(search.toLowerCase())

        const matchesCategory =
            selectedCategory === 'All' ||
            product.productType === selectedCategory

        return matchesSearch && matchesCategory
    })

    return (
        <main className="browse-page">
            <div className="page-container">

                <div className="breadcrumb">
                    Home <span>/</span> All products
                </div>

                <section className="browse-hero">
                    <div>
                        <h1>Compare prices, track changes.</h1>
                        <p>
                            Browse products, compare current prices,
                            and use your wishlist to track items
                            you want to buy.
                        </p>
                    </div>

                    <div className="hero-highlight">
                        Price tracking made simple
                    </div>
                </section>

                <div className="search-section">
                    <input
                        className="product-search"
                        type="search"
                        placeholder="Search products..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>

                <div className="browse-tabs">
                    <span className="active-tab">All products</span>
                    <span className="product-count">
            {products.length} products
          </span>
                </div>

                <div className="browse-layout">
                    <aside className="filter-sidebar">
                        <div className="filter-heading">
                            <h3>Filters</h3>
                            <button
                                className="reset-button"
                                onClick={() => {
                                    setSearch('')
                                    setSelectedCategory('All')
                                }}
                            >
                                Reset all
                            </button>
                        </div>

                        <div className="filter-group">
                            <h4>Category</h4>

                            <div className="category-options">
                                {categories.map(category => (
                                    <button
                                        key={category}
                                        className={
                                            selectedCategory === category
                                                ? 'category-option selected'
                                                : 'category-option'
                                        }
                                        onClick={() =>
                                            setSelectedCategory(category)
                                        }
                                    >
                                        <span>{category}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    <section className="product-section">
                        <div className="products-toolbar">
                            <h2>
                                {loading
                                    ? 'Loading products'
                                    : `${filteredProducts.length} products`}
                            </h2>

                            <span>Browse and compare</span>
                        </div>

                        {loading && (
                            <p className="status-message">
                                Loading products...
                            </p>
                        )}

                        {error && (
                            <p className="status-message error-message">
                                {error}
                            </p>
                        )}

                        {!loading && !error &&
                            filteredProducts.length === 0 && (
                                <p className="status-message">
                                    No products found.
                                </p>
                            )}

                        {!loading && !error && (
                            <div className="product-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.productId}
                                        productId={product.productId}
                                        name={product.productName}
                                        type={product.productType}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>

            </div>
        </main>
    )
}

export default BrowsePage
