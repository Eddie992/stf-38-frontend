import { useRef, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AshParticles from '../components/common/AshParticles';
import { useAshParticles } from '../hooks/useAshParticles';
import './Login.css';

const TAGLINE = 'Time, tasks and directory for NBM service centres.';

const Logo = () => (
    <div className="auth-logo">
        <span className="auth-logo-icon" aria-hidden="true">
            <BarChart2 size={18} strokeWidth={2.5} />
        </span>
        <span className="auth-logo-text">STF38</span>
    </div>
);

const Login = () => {
    const asideRef = useRef(null);
    useAshParticles(asideRef);
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message;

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
        <div className="auth-page">
            <aside className="auth-aside" ref={asideRef}>
                <AshParticles />
                <Logo />
                <div className="auth-brand">
                    <h2 className="auth-headline">
                        Track time.<br />
                        <span>Stay ahead.</span>
                    </h2>
                    <p className="auth-tagline">{TAGLINE}</p>
                </div>
                <p className="auth-aside-foot">Internal staff hub</p>
            </aside>

            <main className="auth-main">
                <div className="auth-compact-brand">
                    <Logo />
                    <p className="auth-tagline">{TAGLINE}</p>
                </div>

                <section className="auth-card" aria-labelledby="login-title">
                    <h1 id="login-title">Welcome back</h1>
                    <p className="auth-card-sub">Please enter your details to sign in.</p>

                    {successMessage && (
                        <div className="auth-message auth-message--success" role="status">
                            <span className="auth-message-dot" aria-hidden="true" />
                            <span>{successMessage}</span>
                        </div>
                    )}
                    {error && (
                        <div className="auth-message" role="alert">
                            <span className="auth-message-dot" aria-hidden="true" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="name@company.com"
                                value={credentials.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="auth-field">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="••••••••"
                                value={credentials.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button type="submit" className="auth-submit" disabled={isLoading}>
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                        <div className="auth-links">
                            <a href="#" className="auth-muted-link">Forgot Password?</a>
                            <p>
                                Don't have an account? <Link to="/signup">Sign Up</Link>
                            </p>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
};

export default Login;
