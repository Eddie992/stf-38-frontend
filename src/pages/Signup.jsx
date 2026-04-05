import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import axiosInstance from '../api/axios';
import './Signup.css';

const Signup = () => {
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
            await axiosInstance.post('user/register/', formData);
            navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
        } catch (err) {
            const data = err.response?.data;
            const msg = data
                ? Object.values(data).flat().join(' ')
                : 'Registration failed. Please try again.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="signup-container">
            {/* LEFT — Branding panel */}
            <div className="signup-left" ref={panelRef}>
                <div className="signup-brand">
                    <div className="signup-logo">
                        <div className="signup-logo-icon">
                            <BarChart2 size={18} strokeWidth={2.5} />
                        </div>
                        <span className="signup-logo-text">PRODUCTIVITY</span>
                    </div>
                    <h2 className="signup-headline">
                        Join the<br />
                        <span>team today.</span>
                    </h2>
                    <p className="signup-tagline">
                        Create your account to start tracking time,
                        managing tasks, and collaborating with your team.
                    </p>
                </div>
            </div>

            {/* RIGHT — Form panel */}
            <div className="signup-right">
                <div className="signup-form-container">
                    <h1>Create Account</h1>
                    <p className="subtitle">Fill in your details to get started.</p>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="first_name">First Name</label>
                                <input
                                    id="first_name"
                                    name="first_name"
                                    type="text"
                                    placeholder="John"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="last_name">Last Name</label>
                                <input
                                    id="last_name"
                                    name="last_name"
                                    type="text"
                                    placeholder="Doe"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@company.com"
                                value={formData.email}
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
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength="8"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password2">Confirm Password</label>
                            <input
                                id="password2"
                                name="password2"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password2}
                                onChange={handleChange}
                                required
                                minLength="8"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-primary-auth"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </button>

                        <p className="signin-link">
                            Already have an account? <Link to="/login">Sign In</Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Signup;
