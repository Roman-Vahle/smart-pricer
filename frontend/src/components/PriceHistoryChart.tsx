import { useEffect, useState } from 'react'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

type StorePrice = {
    productStoreId: number
    storeName: string
    price: number
}

type PriceHistory = {
    priceHistoryId: number
    productStoreId: number
    price: number
    recordedAt: string
}

function formatPrice(price: number): string {
    return `$${price.toFixed(2)}`
}

function formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: '2-digit'
    })
}

function PriceHistoryChart({
                               stores
                           }: {
    stores: StorePrice[]
}) {
    if (stores.length === 0) {
        return (
            <section className="price-history-section">
                <h2>Price History</h2>
                <p className="status-message">
                    No retailer price history available.
                </p>
            </section>
        )
    }

    return <PriceHistoryContent stores={stores} />
}

function PriceHistoryContent({
                                 stores
                             }: {
    stores: StorePrice[]
}) {
    const [selectedStoreId, setSelectedStoreId] = useState(
        stores[0].productStoreId
    )

    const selectedStore = stores.find(
        store => store.productStoreId === selectedStoreId
    ) ?? stores[0]

    return (
        <section className="price-history-section">
            <div className="price-history-heading">
                <div>
                    <h2>Price History</h2>
                    <p>Track price changes over time.</p>
                </div>

                <div className="price-history-store">
                    <label htmlFor="history-store">
                        Retailer
                    </label>

                    <select
                        id="history-store"
                        value={selectedStore.productStoreId}
                        onChange={event =>
                            setSelectedStoreId(Number(event.target.value))
                        }
                    >
                        {stores.map(store => (
                            <option
                                key={store.productStoreId}
                                value={store.productStoreId}
                            >
                                {store.storeName}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <StorePriceHistory
                key={selectedStore.productStoreId}
                store={selectedStore}
            />
        </section>
    )
}

function StorePriceHistory({
                               store
                           }: {
    store: StorePrice
}) {
    const [history, setHistory] = useState<PriceHistory[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const productStoreId = store.productStoreId

    useEffect(() => {
        const controller = new AbortController()

        async function loadHistory() {
            try {
                const response = await fetch(
                    `/api/price-histories/product-store/${productStoreId}`,
                    {
                        signal: controller.signal
                    }
                )

                if (!response.ok) {
                    throw new Error(
                        `Failed to load price history (HTTP ${response.status}).`
                    )
                }

                const data: PriceHistory[] = await response.json()

                if (!controller.signal.aborted) {
                    setHistory(data)
                }
            } catch (error) {
                if (controller.signal.aborted) return

                setError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to load price history.'
                )
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadHistory()

        return () => controller.abort()
    }, [productStoreId])

    const chartData = history
        .map(record => ({
            ...record,
            timestamp: new Date(record.recordedAt).getTime()
        }))
        .sort((a, b) => a.timestamp - b.timestamp)

    const lowestPrice = history.length > 0
        ? Math.min(...history.map(record => record.price))
        : null

    const highestPrice = history.length > 0
        ? Math.max(...history.map(record => record.price))
        : null

    const firstTimestamp = chartData[0]?.timestamp ?? 0
    const lastTimestamp =
        chartData[chartData.length - 1]?.timestamp ?? 0

    const timePadding = firstTimestamp === lastTimestamp
        ? 86400000
        : 0

    return (
        <>
            <div className="price-history-stats">
                <div className="price-history-stat">
                    <span>Current Price</span>

                    <strong className="history-current">
                        {formatPrice(store.price)}
                    </strong>
                </div>

                <div className="price-history-stat">
                    <span>Historical Low</span>

                    <strong className="history-lowest">
                        {lowestPrice !== null
                            ? formatPrice(lowestPrice)
                            : '—'}
                    </strong>
                </div>

                <div className="price-history-stat">
                    <span>Historical High</span>

                    <strong>
                        {highestPrice !== null
                            ? formatPrice(highestPrice)
                            : '—'}
                    </strong>
                </div>
            </div>

            {loading && (
                <p className="status-message">
                    Loading price history...
                </p>
            )}

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {!loading && !error && chartData.length === 0 && (
                <div className="price-history-empty">
                    <h3>No price history available</h3>
                    <p>Historical prices will appear here as they are recorded.</p>
                </div>
            )}

            {!loading && !error && chartData.length > 0 && (
                <>
                    <div className="price-history-chart">
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart
                                data={chartData}
                                margin={{
                                    top: 15,
                                    right: 20,
                                    bottom: 10,
                                    left: 10
                                }}
                            >
                                <CartesianGrid
                                    stroke="#292b3a"
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="timestamp"
                                    type="number"
                                    domain={[
                                        firstTimestamp - timePadding,
                                        lastTimestamp + timePadding
                                    ]}
                                    tickFormatter={formatDate}
                                    stroke="#a1a1b5"
                                    fontSize={12}
                                    tickLine={false}
                                    minTickGap={30}
                                />

                                <YAxis
                                    tickFormatter={formatPrice}
                                    stroke="#a1a1b5"
                                    fontSize={12}
                                    tickLine={false}
                                    width={80}
                                />

                                <Tooltip
                                    formatter={value =>
                                        typeof value === 'number'
                                            ? formatPrice(value)
                                            : String(value)
                                    }
                                    labelFormatter={timestamp =>
                                        new Date(Number(timestamp))
                                            .toLocaleString()
                                    }
                                    contentStyle={{
                                        backgroundColor: '#1b1c29',
                                        borderColor: '#343547',
                                        borderRadius: '8px',
                                        color: '#f1f1f5'
                                    }}
                                    labelStyle={{
                                        color: '#a1a1b5'
                                    }}
                                />

                                <Line
                                    type="linear"
                                    dataKey="price"
                                    name="Price"
                                    stroke="#a78bfa"
                                    strokeWidth={3}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                    isAnimationActive={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <p className="price-history-note">
                        {chartData.length}{' '}
                        {chartData.length === 1
                            ? 'recorded price'
                            : 'recorded prices'}
                        {' '}from {store.storeName}.
                    </p>

                    {chartData.length === 1 && (
                        <p className="price-history-note">
                            Additional records are needed to show a price trend.
                        </p>
                    )}
                </>
            )}
        </>
    )
}

export default PriceHistoryChart