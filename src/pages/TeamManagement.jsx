import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import { Users, Eye, X, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { API_ENDPOINTS } from '../utils/constants';
import './History.css';
import './TeamManagement.css';

// ─── Field display helper ────────────────────────────────────────────────────

const Field = ({ label, value }) => (
    <div className="tm-field">
        <span className="tm-field-label">{label}</span>
        <span className="tm-field-value">{value || <em className="tm-empty">Not provided</em>}</span>
    </div>
);

// ─── Employee Review Panel ───────────────────────────────────────────────────
// States: 'viewing' | 'requesting'

const ReviewPanel = ({ employee, onClose, onApprove, onReject }) => {
    const [mode, setMode] = useState('viewing');   // 'viewing' | 'requesting'
    const [feedback, setFeedback] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Reset mode and feedback when employee changes or panel closes
    useEffect(() => {
        if (!employee) {
            setMode('viewing');
            setFeedback('');
        }
    }, [employee]);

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
        <div className="tm-modal-backdrop" onClick={onClose}>
            <div className="tm-modal" onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div className="tm-modal-header">
                    <div>
                        <h2>{employee.first_name} {employee.last_name}</h2>
                        <p className="tm-modal-sub">{employee.email}</p>
                    </div>
                    <button className="tm-modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                {/* Employee details */}
                <div className="tm-modal-body">
                    <div className="tm-fields-grid">
                        <Field label="Phone" value={employee.phone} />
                        <Field label="Date of Birth" value={employee.date_of_birth} />
                        <Field label="Employee ID" value={employee.employee_id} />
                        <Field label="Department" value={employee.department} />
                        <Field label="Unit" value={employee.unit} />
                        <Field label="Position" value={employee.position} />
                        <Field label="Grade" value={employee.grade} />
                        <Field label="Role" value={employee.role} />
                    </div>

                    {/* Request changes textarea — shown only in 'requesting' mode */}
                    {mode === 'requesting' && (
                        <div className="tm-feedback-section">
                            <label className="tm-feedback-label">
                                What should {employee.first_name} fix before you approve?
                            </label>
                            <textarea
                                className="tm-feedback-textarea"
                                placeholder="e.g. Please provide your correct employee ID and confirm your department..."
                                value={feedback}
                                onChange={e => setFeedback(e.target.value)}
                                rows={4}
                                autoFocus
                            />
                        </div>
                    )}
                </div>

                {/* Footer actions */}
                <div className="tm-modal-footer">
                    {mode === 'viewing' ? (
                        <>
                            <button
                                className="tm-btn tm-btn-reject"
                                onClick={() => setMode('requesting')}
                            >
                                <AlertTriangle size={15} />
                                Request Changes
                            </button>
                            <button
                                className="tm-btn tm-btn-approve"
                                onClick={handleApprove}
                                disabled={actionLoading}
                            >
                                <CheckCircle size={15} />
                                {actionLoading ? 'Approving...' : 'Approve'}
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                className="tm-btn tm-btn-ghost"
                                onClick={() => { setMode('viewing'); setFeedback(''); }}
                            >
                                ← Back
                            </button>
                            <button
                                className="tm-btn tm-btn-reject"
                                onClick={handleSendFeedback}
                                disabled={actionLoading || !feedback.trim()}
                            >
                                {actionLoading ? 'Sending...' : 'Send Feedback'}
                            </button>
                        </>
                    )}
                </div>

            </div>
        </div>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const TeamManagement = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);   // employee being reviewed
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

    return (
        <div className="history-page">
            <div className="history-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Users size={28} />
                    <h1>Team Management</h1>
                </div>
            </div>

            <div className="tm-card">
                <h2 className="tm-section-title">
                    Pending Approvals
                    {pendingUsers.length > 0 && (
                        <span className="tm-count-badge">{pendingUsers.length}</span>
                    )}
                </h2>

                {loading ? (
                    <div className="tm-empty-state">Loading...</div>
                ) : pendingUsers.length === 0 ? (
                    <div className="tm-empty-state">No users currently awaiting approval 🎉</div>
                ) : (
                    <div className="tm-table-wrapper">
                        <table className="tm-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Employee ID</th>
                                    <th>Position</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingUsers.map(emp => (
                                    <tr key={emp.id}>
                                        <td className="tm-name">{emp.first_name} {emp.last_name}</td>
                                        <td>{emp.email}</td>
                                        <td>{emp.employee_id || '—'}</td>
                                        <td>{emp.position || '—'}</td>
                                        <td>
                                            <button
                                                className="tm-btn-view"
                                                onClick={() => setSelected(emp)}
                                            >
                                                <Eye size={14} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <ReviewPanel
                employee={selected}
                onClose={() => setSelected(null)}
                onApprove={handleApprove}
                onReject={handleReject}
            />
        </div>
    );
};

export default TeamManagement;
