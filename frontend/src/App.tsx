
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router'
import Navbar from './components/Navbar'
import BrowsePage from './pages/BrowsePage'
import WishlistPage from './pages/WishlistPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import WishlistDetailsPage from "./pages/WishListDetailsPage.tsx";
import PriceAlertsPage from './pages/PriceAlertsPage'
import SettingsPage from './pages/SettingsPage'

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/" element={<BrowsePage />} />
                <Route
                    path="/wishlist"
                    element={<WishlistPage />}
                />
                <Route
                    path="/products/:productId"
                    element={<ProductDetailsPage />}
                />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/wishlist/:wishlistId" element={<WishlistDetailsPage />} />
                <Route
                    path="/price-alerts"
                    element={<PriceAlertsPage />}
                />
            </Routes>

            <footer className="site-footer">
                <div className="footer-inner">
                    <span>© 2026 Smart Pricer</span>
                    <span>Compare. Track. Save.</span>
                </div>
            </footer>
        </BrowserRouter>
    )
}

export default App
