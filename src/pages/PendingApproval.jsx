import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BarChart2 } from 'lucide-react';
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
            <div className="pending-logo">
                <span className="pending-logo-icon" aria-hidden="true">
                    <BarChart2 size={16} strokeWidth={2.5} />
                </span>
                <span>STF38</span>
            </div>

            <section className="q-panel pending-panel" aria-labelledby="pending-title">
                {hasFeedback ? (
                    <>
                        <p className="pending-status">
                            <span className="pending-dot pending-dot--danger" aria-hidden="true" />
                            Needs changes
                        </p>
                        <h1 id="pending-title">Changes Requested</h1>
                        <p className="pending-text">
                            Your supervisor has reviewed your profile and needs you to make some changes before approval.
                        </p>
                        <div className="pending-feedback">
                            <p className="pending-feedback-label">Supervisor's Feedback:</p>
                            <p className="pending-feedback-text">{user.rejection_feedback}</p>
                        </div>
                        <h2 className="pending-next-title">What happens next</h2>
                        <ol className="pending-steps">
                            <li>Update your profile with the requested changes.</li>
                            <li>Resubmit it for your supervisor to review again.</li>
                        </ol>
                        <div className="pending-actions">
                            <Button variant="black" onClick={() => navigate('/onboarding')}>
                                Update & Resubmit Profile
                            </Button>
                            <Button variant="ghost" onClick={logout}>Log out</Button>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="pending-status">
                            <span className="pending-dot" aria-hidden="true" />
                            Pending review
                        </p>
                        <h1 id="pending-title">Approval Pending</h1>
                        <p className="pending-text">
                            Your account has been created. Your supervisor will review and approve your registration shortly.
                        </p>
                        <h2 className="pending-next-title">What happens next</h2>
                        <ol className="pending-steps">
                            <li>Your supervisor reviews your profile.</li>
                            <li>This page will update automatically when you're approved.</li>
                        </ol>
                        <div className="pending-actions">
                            <Button variant="ghost" onClick={logout}>Log out</Button>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default PendingApproval;
