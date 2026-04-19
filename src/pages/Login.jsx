import { useState, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useMouseGlow } from '../hooks/useMouseGlow';
import './Login.css';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message;

    const panelRef = useRef(null);
    useMouseGlow(panelRef);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await login(credentials);
            const destination = location.state?.from?.pathname || '/dashboard';
            navigate(destination, { replace: true });
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.detail || 'Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            {/* Mobile-only branding header */}
            <div className="login-mobile-header">
                <div className="login-brand">
                    <div className="login-logo">
                        <div className="login-logo-icon">
                            <BarChart2 size={18} strokeWidth={2.5} />
                        </div>
                        <span className="login-logo-text">PRODUCTIVITY</span>
                    </div>
                    <h2 className="login-headline">
                        Track time.<br />
                        <span>Stay ahead.</span>
                    </h2>
                    <p className="login-tagline">
                        The enterprise hub for time tracking, task management,
                        and team productivity — all in one place.
                    </p>
                </div>
                <div className="login-mobile-stats">
                    <div className="login-stat-card login-stat-card--1">
                        <div className="login-stat-value">12<span>/15</span></div>
                        <div className="login-stat-label">Tasks Today</div>
                    </div>
                    <div className="login-stat-card login-stat-card--2">
                        <div className="login-stat-value">94<span>%</span></div>
                        <div className="login-stat-label">Team Output</div>
                    </div>
                    <div className="login-stat-card login-stat-card--3">
                        <div className="login-stat-value">6.5<span>h</span></div>
                        <div className="login-stat-label">Tracked Today</div>
                    </div>
                </div>
            </div>

            {/* LEFT — Branding panel */}
            <div className="login-left" ref={panelRef}>

                {/* Floating stat text */}
                <div className="login-stat-card login-stat-card--1">
                    <div className="login-stat-value">12<span>/15</span></div>
                    <div className="login-stat-label">Tasks Today</div>
                </div>
                <div className="login-stat-card login-stat-card--2">
                    <div className="login-stat-value">94<span>%</span></div>
                    <div className="login-stat-label">Team Output</div>
                </div>
                <div className="login-stat-card login-stat-card--3">
                    <div className="login-stat-value">6.5<span>h</span></div>
                    <div className="login-stat-label">Tracked Today</div>
                </div>

                <div className="login-brand">
                    <div className="login-logo">
                        <div className="login-logo-icon">
                            <BarChart2 size={18} strokeWidth={2.5} />
                        </div>
                        <span className="login-logo-text">PRODUCTIVITY</span>
                    </div>
                    <h2 className="login-headline">
                        Track time.<br />
                        <span>Stay ahead.</span>
                    </h2>
                    <p className="login-tagline">
                        The enterprise hub for time tracking, task management,
                        and team productivity — all in one place.
                    </p>
                </div>
            </div>

            {/* RIGHT — Form panel */}
            <div className="login-right">
                <div className="login-form-container">
                    <h1>Welcome back</h1>
                    <p className="subtitle">Please enter your details to sign in.</p>

                    {successMessage && <div className="success-message">{successMessage}</div>}
                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@company.com"
                                value={credentials.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                value={credentials.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn-primary-auth"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                        <a href="#" className="forgot-link">Forgot Password?</a>
                        <p className="signup-link">
                            Don't have an account? <Link to="/signup">Sign Up</Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
