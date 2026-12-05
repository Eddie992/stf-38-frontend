import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import { X } from 'lucide-react';
import Button from '../components/common/Button';
import { useToast } from '../context/ToastContext';
import { API_ENDPOINTS } from '../utils/constants';
import './TeamManagement.css';

const fullName = (emp) => [emp.first_name, emp.last_name].filter(Boolean).join(' ') || emp.email || 'Unnamed';

const initials = (emp) => {
    const letters = [emp.first_name, emp.last_name].filter(Boolean).map(s => s.trim()[0]).join('');
    return (letters || emp.email?.[0] || '?').toUpperCase();
};

const Field = ({ label, value }) => (
    <li>
        <span className="q-stat-label">{label}</span>
        <span className={`tm-field-value${value ? '' : ' muted'}`}>{value || 'Not provided'}</span>
    </li>
);

const ReviewPanel = ({ employee, onClose, onApprove, onReject }) => {
    const [mode, setMode] = useState('viewing');
    const [feedback, setFeedback] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        if (!employee) {
            setMode('viewing');
            setFeedback('');
        }
    }, [employee]);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    if (!employee) return null;

    const handleApprove = async () => {
        setActionLoading(true);
        await onApprove(employee.id);
        setActionLoading(false);
        onClose();
    };

    const handleSendFeedback = async () => {
        if (!feedback.trim()) return;
        setActionLoading(true);
        await onReject(employee.id, feedback);
        setActionLoading(false);
        onClose();
    };

    return (
        <>
            <div className="tm-sheet-backdrop" onClick={onClose} />
            <div className="tm-sheet" role="dialog" aria-modal="true" aria-labelledby="tm-sheet-title"
                onClick={e => e.stopPropagation()}>
                <div className="tm-sheet-header">
                    <span className="q-avatar" aria-hidden="true">{initials(employee)}</span>
                    <div className="tm-sheet-heading">
                        <h2 id="tm-sheet-title">{employee.first_name} {employee.last_name}</h2>
                        <p>{employee.email}</p>
                    </div>
                    <button type="button" className="q-icon-btn" onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                <div className="tm-sheet-body">
                    <ul className="q-stats">
                        <Field label="Phone" value={employee.phone} />
                        <Field label="Date of birth" value={employee.date_of_birth} />
                        <Field label="Employee ID" value={employee.employee_id} />
                        <Field label="Department" value={employee.department} />
                        <Field label="Unit" value={employee.unit} />
                        <Field label="Position" value={employee.position} />
                        <Field label="Grade" value={employee.grade} />
                        <Field label="Role" value={employee.role} />
                    </ul>

                    {mode === 'requesting' && (
                        <div className="tm-feedback">
                            <label htmlFor="tm-feedback-text">
                                What should {employee.first_name} fix before you approve?
                            </label>
                            <textarea
                                id="tm-feedback-text"
                                placeholder="e.g. Please provide your correct employee ID and confirm your department..."
                                value={feedback}
                                onChange={e => setFeedback(e.target.value)}
                                rows={4}
                                autoFocus
                            />
                        </div>
                    )}
                </div>

                <div className="tm-sheet-footer">
                    {mode === 'viewing' ? (
                        <>
                            <Button variant="ghost" size="sm" onClick={() => setMode('requesting')}>
                                Request changes
                            </Button>
                            <Button variant="black" size="sm" onClick={handleApprove} disabled={actionLoading}>
                                {actionLoading ? 'Approving...' : 'Approve'}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="ghost" size="sm" onClick={() => { setMode('viewing'); setFeedback(''); }}>
                                Back
                            </Button>
                            <Button variant="black" size="sm" onClick={handleSendFeedback}
                                disabled={actionLoading || !feedback.trim()}>
                                {actionLoading ? 'Sending...' : 'Send feedback'}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

const TeamManagement = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [approvingId, setApprovingId] = useState(null);
    const { showToast } = useToast();

    const fetchPendingUsers = useCallback(async () => {
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.PENDING_SUBORDINATES);
            setPendingUsers(res.data);
        } catch {
            showToast('Failed to load pending approvals', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => { fetchPendingUsers(); }, [fetchPendingUsers]);

    const handleApprove = async (userId) => {
        try {
            await axiosInstance.post(`${API_ENDPOINTS.APPROVE_USER}${userId}/`);
            showToast('User approved successfully', 'success');
            fetchPendingUsers();
        } catch {
            showToast('Approval failed', 'error');
        }
    };

    const handleReject = async (userId, feedback) => {
        try {
            await axiosInstance.post(`${API_ENDPOINTS.REJECT_USER}${userId}/`, { feedback });
            showToast('Feedback sent to employee', 'success');
            fetchPendingUsers();
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to send feedback', 'error');
        }
    };

    const approveFromList = async (userId) => {
        setApprovingId(userId);
        await handleApprove(userId);
        setApprovingId(null);
    };

    const closePanel = useCallback(() => setSelected(null), []);

    return (
        <div className="q-page team-management-page">
            <div className="q-page-header">
                <h1>Team management</h1>
                <p>Review and approve people who signed up under you.</p>
            </div>

            <section className="q-panel" aria-labelledby="tm-pending-title">
                <div className="q-panel-header">
                    <h2 className="q-panel-title" id="tm-pending-title">
                        Pending approvals
                        {!loading && <span className="q-count">{pendingUsers.length}</span>}
                    </h2>
                </div>

                {loading ? (
                    <p className="q-empty">Loading...</p>
                ) : pendingUsers.length === 0 ? (
                    <p className="q-empty">No one is waiting for approval.</p>
                ) : (
                    <ul className="q-list" aria-label="Pending approvals">
                        {pendingUsers.map(emp => {
                            const name = fullName(emp);
                            const meta = [emp.position, emp.employee_id && `ID ${emp.employee_id}`, emp.email].filter(Boolean);
                            return (
                                <li key={emp.id}>
                                    <div className="q-row tm-row">
                                        <span className="q-avatar" aria-hidden="true">{initials(emp)}</span>
                                        <div className="q-row-main">
                                            <span className="q-row-title">{name}</span>
                                            <span className="q-row-meta tm-row-meta">
                                                {meta.map((m, i) => (
                                                    <span key={i}>{i > 0 && <span aria-hidden="true">· </span>}{m}</span>
                                                ))}
                                            </span>
                                        </div>
                                        <div className="q-row-end tm-row-end">
                                            <Button variant="ghost" size="sm" onClick={() => setSelected(emp)}>
                                                Review<span className="tm-sr-only"> {name}</span>
                                            </Button>
                                            <Button variant="black" size="sm" onClick={() => approveFromList(emp.id)}
                                                disabled={approvingId === emp.id}>
                                                {approvingId === emp.id ? 'Approving...' : 'Approve'}
                                                <span className="tm-sr-only"> {name}</span>
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {selected && (
                <ReviewPanel
                    employee={selected}
                    onClose={closePanel}
                    onApprove={handleApprove}
                    onReject={handleReject}
                />
            )}
        </div>
    );
};

export default TeamManagement;
