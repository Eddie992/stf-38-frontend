import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import axiosInstance from '../api/axios';
import ServiceCentreSelect from '../components/Directory/ServiceCentreSelect';
import { API_ENDPOINTS } from '../utils/constants';
import './Login.css';
import './Signup.css';

const INITIAL_FORM = {
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    department: '',
    position: '',
    unit: '',
    grade: '',
    employee_id: '',
    service_centre: '',
    role: 'employee',
    reporting_to: '',
};

const Onboarding = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [supervisors, setSupervisors] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        phone: user?.phone || '',
        date_of_birth: user?.date_of_birth || '',
        department: user?.department || '',
        position: user?.position || '',
        unit: user?.unit || '',
        grade: user?.grade || '',
        employee_id: user?.employee_id || '',
        service_centre: user?.service_centre ? String(user.service_centre) : '',
        role: user?.role || 'employee',
        reporting_to: '',
    });

    useEffect(() => {
        axiosInstance.get(API_ENDPOINTS.SUPERVISORS)
            .then(res => setSupervisors(res.data))
            .catch(() => showToast('Could not load supervisors list', 'error'));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Strip empty optional fields before sending
        const payload = Object.fromEntries(
            Object.entries(formData).filter(([, v]) => v !== '')
        );

        try {
            await axiosInstance.put(API_ENDPOINTS.PROFILE, payload);
            // Fetch fresh user data (with updated role + is_approved) into context
            await refreshUser();
            showToast('Profile completed!', 'success');
            // ProtectedRoute will now redirect correctly:
            //   supervisor (is_approved=true)  → /dashboard
            //   employee   (is_approved=false) → /pending-approval
            navigate('/dashboard');
        } catch (err) {
            console.error('Onboarding failed:', err);
            const msg = err.response?.data
                ? Object.values(err.response.data).flat().join(' ')
                : 'Failed to update profile.';
            showToast(msg, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page auth-page--single">
            <main className="auth-main">
                <div className="auth-compact-brand">
                    <div className="auth-logo">
                        <span className="auth-logo-icon" aria-hidden="true">
                            <BarChart2 size={18} strokeWidth={2.5} />
                        </span>
                        <span className="auth-logo-text">STF38</span>
                    </div>
                    <p className="auth-tagline">Almost there. Complete your profile to start using the system.</p>
                </div>

                <section className="auth-card auth-card--wide" aria-labelledby="onboarding-title">
                    <h1 id="onboarding-title">Complete Profile</h1>
                    <p className="auth-card-sub">Please provide your employment details</p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <fieldset className="auth-section">
                            <legend className="auth-section-title">Personal details</legend>
                            <div className="auth-grid">
                                <div className="auth-field">
                                    <label htmlFor="onboarding-first-name">First Name</label>
                                    <input id="onboarding-first-name" name="first_name" value={formData.first_name} onChange={handleChange} type="text" autoComplete="given-name" required />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-last-name">Last Name</label>
                                    <input id="onboarding-last-name" name="last_name" value={formData.last_name} onChange={handleChange} type="text" autoComplete="family-name" required />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-phone">Phone Number</label>
                                    <input id="onboarding-phone" name="phone" value={formData.phone} onChange={handleChange} type="tel" autoComplete="tel" placeholder="+1 234 567 890" />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-dob">Date of Birth</label>
                                    <input id="onboarding-dob" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} type="date" />
                                </div>
                            </div>
                        </fieldset>

                        <fieldset className="auth-section">
                            <legend className="auth-section-title">Employment</legend>
                            <div className="auth-grid">
                                <div className="auth-field">
                                    <label htmlFor="onboarding-employee-id">Employee ID</label>
                                    <input id="onboarding-employee-id" name="employee_id" value={formData.employee_id} onChange={handleChange} type="text" placeholder="EMP-12345" required />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-service-centre">Service Centre <span className="auth-required">*</span></label>
                                    <ServiceCentreSelect id="onboarding-service-centre" value={formData.service_centre}
                                        onChange={handleChange} required />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-department">Department</label>
                                    <input id="onboarding-department" name="department" value={formData.department} onChange={handleChange} type="text" placeholder="Engineering" />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-unit">Unit</label>
                                    <input id="onboarding-unit" name="unit" value={formData.unit} onChange={handleChange} type="text" placeholder="Frontend" />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-position">Position</label>
                                    <input id="onboarding-position" name="position" value={formData.position} onChange={handleChange} type="text" placeholder="Developer" />
                                </div>
                                <div className="auth-field">
                                    <label htmlFor="onboarding-grade">Grade</label>
                                    <input id="onboarding-grade" name="grade" value={formData.grade} onChange={handleChange} type="text" placeholder="L4" />
                                </div>
                            </div>
                        </fieldset>

                        <fieldset className="auth-section">
                            <legend className="auth-section-title">Role and reporting</legend>
                            <p className="auth-section-hint">Employees are approved by the supervisor they report to.</p>
                            <div className="auth-grid">
                                <div className="auth-field">
                                    <label htmlFor="onboarding-role">Role</label>
                                    <select id="onboarding-role" name="role" value={formData.role} onChange={handleChange}>
                                        <option value="employee">Employee</option>
                                        <option value="supervisor">Supervisor</option>
                                    </select>
                                </div>

                                {formData.role === 'employee' && (
                                    <div className="auth-field">
                                        <label htmlFor="onboarding-reporting-to">Reporting Supervisor</label>
                                        <select id="onboarding-reporting-to" name="reporting_to" value={formData.reporting_to} onChange={handleChange} required>
                                            <option value="">Select Supervisor</option>
                                            {supervisors.map(sup => (
                                                <option key={sup.id} value={sup.id}>{sup.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </fieldset>

                        <button type="submit" className="auth-submit" disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Complete Setup'}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
};

export default Onboarding;
