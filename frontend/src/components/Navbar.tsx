import { NavLink } from 'react-router'
import { useAuth } from '../hooks/useAuth'

function Navbar() {

    const { user, logout } = useAuth()

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <NavLink to="/" className="navbar-brand">
                    <span className="brand-icon">◇</span>
                    <span>Smart <strong>Pricer</strong></span>
                </NavLink>

                <nav className="navbar-links">
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            isActive ? 'nav-link active' : 'nav-link'
                        }
                    >
                        Browse
                    </NavLink>

                    {user ? (
                        <div className="navbar-account">
                            <span>{user.userName}</span>
                            <button type="button" onClick={logout}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <NavLink to="/login" className="nav-link">
                            Sign In
                        </NavLink>
                    )}

                    <NavLink
                        to="/wishlist"
                        className={({ isActive }) =>
                            isActive ? 'nav-link active' : 'nav-link'
                        }
                    >
                        Wishlist
                    </NavLink>

                    <NavLink
                        to="/price-alerts"
                        className={({ isActive }) =>
                            isActive ? 'nav-link active' : 'nav-link'
                        }
                    >
                        Price Alerts
                    </NavLink>

                </nav>
            </div>
        </header>
    )
}

export default Navbar
