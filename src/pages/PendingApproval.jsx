import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Button from '../components/common/Button';
import './PendingApproval.css';

const PendingApproval = () => {
    const { user, logout, refreshUser } = useAuth();
    const navigate = useNavigate();

    // Poll for approval status every 30 seconds
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const fresh = await refreshUser();
                if (fresh.is_approved) {
                    navigate('/dashboard', { replace: true });
                }
            } catch {
                // silent fail
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [refreshUser, navigate]);

    const hasFeedback = !!user?.rejection_feedback;

    return (
        <div className="pending-page">
            <div className="pending-card">
                {hasFeedback ? (
                    <>
                        <div className="pending-icon pending-icon--warning">
                            <AlertTriangle size={36} />
                        </div>
                        <h1>Changes Requested</h1>
                        <p className="pending-subtitle">
                            Your supervisor has reviewed your profile and needs you to make some changes before approval.
                        </p>
                        <div className="pending-feedback-box">
                            <p className="pending-feedback-label">Supervisor's Feedback:</p>
                            <p className="pending-feedback-text">{user.rejection_feedback}</p>
                        </div>
                        <Button variant="black" onClick={() => navigate('/onboarding')}>
                            Update & Resubmit Profile
                        </Button>
                    </>
                ) : (
                    <>
                        <div className="pending-icon pending-icon--info">
                            <Clock size={36} />
                        </div>
                        <h1>Approval Pending</h1>
                        <p className="pending-subtitle">
                            Your account has been created. Your supervisor will review and approve your registration shortly.
                        </p>
                        <div className="pending-hint">
                            <CheckCircle2 size={14} />
                            <span>This page will update automatically when you're approved.</span>
                        </div>
                    </>
                )}
                <button className="pending-logout-link" onClick={logout}>
                    Log out
                </button>
            </div>
        </div>
    );
};

export default PendingApproval;
