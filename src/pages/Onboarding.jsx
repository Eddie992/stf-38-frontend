import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import axiosInstance from '../api/axios';
import ServiceCentreSelect from '../components/Directory/ServiceCentreSelect';
import { API_ENDPOINTS } from '../utils/constants';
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
        <div className="signup-container">
            <div className="signup-left">
                <div className="illustration-placeholder">
                    <h2>Almost There!</h2>
                    <p>Complete your profile to start using the system.</p>
                </div>
            </div>

            <div className="signup-right">
                <div className="signup-form-container">
                    <h1>Complete Profile</h1>
                    <p className="subtitle">Please provide your employment details</p>

                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>First Name</label>
                                <input name="first_name" value={formData.first_name} onChange={handleChange} type="text" required />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input name="last_name" value={formData.last_name} onChange={handleChange} type="text" required />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input name="phone" value={formData.phone} onChange={handleChange} type="tel" placeholder="+1 234 567 890" />
                            </div>
                            <div className="form-group">
                                <label>Date of Birth</label>
                                <input name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} type="date" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Employee ID</label>
                            <input name="employee_id" value={formData.employee_id} onChange={handleChange} type="text" placeholder="EMP-12345" required />
                        </div>

                        <div className="form-group">
                            <label htmlFor="onboarding-service-centre">Service Centre <span className="required">*</span></label>
                            <ServiceCentreSelect id="onboarding-service-centre" value={formData.service_centre}
                                onChange={handleChange} required />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Department</label>
                                <input name="department" value={formData.department} onChange={handleChange} type="text" placeholder="Engineering" />
                            </div>
                            <div className="form-group">
                                <label>Unit</label>
                                <input name="unit" value={formData.unit} onChange={handleChange} type="text" placeholder="Frontend" />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Position</label>
                                <input name="position" value={formData.position} onChange={handleChange} type="text" placeholder="Developer" />
                            </div>
                            <div className="form-group">
                                <label>Grade</label>
                                <input name="grade" value={formData.grade} onChange={handleChange} type="text" placeholder="L4" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Role</label>
                            <select name="role" value={formData.role} onChange={handleChange} className="form-select">
                                <option value="employee">Employee</option>
                                <option value="supervisor">Supervisor</option>
                            </select>
                        </div>

                        {formData.role === 'employee' && (
                            <div className="form-group">
                                <label>Reporting Supervisor</label>
                                <select name="reporting_to" value={formData.reporting_to} onChange={handleChange} className="form-select" required>
                                    <option value="">Select Supervisor</option>
                                    {supervisors.map(sup => (
                                        <option key={sup.id} value={sup.id}>{sup.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Complete Setup'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
