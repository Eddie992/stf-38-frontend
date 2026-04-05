import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message;

    // Mouse-tracking glow
    const panelRef = useRef(null);
    const mouseTarget = useRef({ x: 0, y: 0 });
    const mouseCurrent = useRef({ x: 0, y: 0 });
    const rafId = useRef(null);

    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;

        const onMouseMove = (e) => {
            const rect = panel.getBoundingClientRect();
            mouseTarget.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        };

        const lerp = (a, b, t) => a + (b - a) * t;

        const tick = () => {
            const cur = mouseCurrent.current;
            const tgt = mouseTarget.current;
            cur.x = lerp(cur.x, tgt.x, 0.07);
            cur.y = lerp(cur.y, tgt.y, 0.07);

            panel.style.background = `
                radial-gradient(160px circle at ${cur.x}px ${cur.y}px,
                    rgba(96,165,250,0.18) 0%, transparent 100%),
                radial-gradient(500px circle at ${cur.x}px ${cur.y}px,
                    rgba(59,130,246,0.07) 0%, transparent 100%),
                #0a0a0a
            `;
            rafId.current = requestAnimationFrame(tick);
        };

        panel.addEventListener('mousemove', onMouseMove);
        rafId.current = requestAnimationFrame(tick);

        return () => {
            panel.removeEventListener('mousemove', onMouseMove);
            cancelAnimationFrame(rafId.current);
        };
    }, []);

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
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.detail || 'Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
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
