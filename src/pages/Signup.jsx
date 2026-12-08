import { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';
import AshParticles from '../components/common/AshParticles';
import { useAshParticles } from '../hooks/useAshParticles';
import './Login.css';
import './Signup.css';

const TAGLINE = 'Time, tasks and directory for NBM service centres.';

const Logo = () => (
    <div className="auth-logo">
        <span className="auth-logo-icon" aria-hidden="true">
            <BarChart2 size={18} strokeWidth={2.5} />
        </span>
        <span className="auth-logo-text">STF38</span>
    </div>
);

const Signup = () => {
    const asideRef = useRef(null);
    useAshParticles(asideRef);
    const [formData, setFormData] = useState({
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        password2: ''
    });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (formData.password !== formData.password2) {
            setError('Passwords do not match');
            return;
        }
        setIsLoading(true);
        try {
            await axiosInstance.post(API_ENDPOINTS.REGISTER, formData);
            navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
        } catch (err) {
            const data = err.response?.data;
            let msg = 'Registration failed. Please try again.';
            if (data) {
                if (typeof data === 'string') {
                    msg = 'Registration failed. Please try again.';
                } else if (data.detail) {
                    msg = data.detail;
                } else {
                    msg = Object.values(data)
                        .flat()
                        .map(e => (typeof e === 'string' ? e : e.message || String(e)))
                        .join(' ');
                }
            }
            setError(msg);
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
                        Join the<br />
                        <span>team today.</span>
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

                <section className="auth-card" aria-labelledby="signup-title">
                    <h1 id="signup-title">Create Account</h1>
                    <p className="auth-card-sub">Fill in your details to get started.</p>

                    {error && (
                        <div className="auth-message" role="alert">
                            <span className="auth-message-dot" aria-hidden="true" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-row">
                            <div className="auth-field">
                                <label htmlFor="first_name">First Name</label>
                                <input
                                    id="first_name"
                                    name="first_name"
                                    type="text"
                                    autoComplete="given-name"
                                    placeholder="John"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="auth-field">
                                <label htmlFor="last_name">Last Name</label>
                                <input
                                    id="last_name"
                                    name="last_name"
                                    type="text"
                                    autoComplete="family-name"
                                    placeholder="Doe"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="name@company.com"
                                value={formData.email}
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
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength="8"
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password2">Confirm Password</label>
                            <input
                                id="password2"
                                name="password2"
                                type="password"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={formData.password2}
                                onChange={handleChange}
                                required
                                minLength="8"
                            />
                        </div>

                        <button type="submit" className="auth-submit" disabled={isLoading}>
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </button>

                        <div className="auth-links">
                            <p>
                                Already have an account? <Link to="/login">Sign In</Link>
                            </p>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
};

export default Signup;
