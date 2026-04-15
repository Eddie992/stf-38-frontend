
import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from './ToastContext';
import { clockIn, clockOut, startBreak, endBreak, getMyRecords } from '../api/timetrack';
import { CLOCK_STATES } from '../utils/constants';
import ConfirmModal from '../components/common/ConfirmModal';

const TimeTrackContext = createContext(null);

export const TimeTrackProvider = ({ children }) => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [clockStatus, setClockStatus] = useState(CLOCK_STATES.NOT_CLOCKED_IN);
    const [loading, setLoading] = useState(true);
    const [confirmData, setConfirmData] = useState(null);

    const fetchStatus = async () => {
        setLoading(true);
        try {
            // Use local date for "today"
            const today = new Date().toLocaleDateString('en-CA');
            const records = await getMyRecords({ date: today });
            if (records && records.length > 0) {
                const latest = records[0];
                if (latest.end_time) setClockStatus(CLOCK_STATES.CLOCKED_OUT);
                else if (latest.break_end_time) setClockStatus(CLOCK_STATES.BREAK_ENDED);
                else if (latest.break_start_time) setClockStatus(CLOCK_STATES.ON_BREAK);
                else if (latest.start_time) setClockStatus(CLOCK_STATES.CLOCKED_IN);
            } else {
                setClockStatus(CLOCK_STATES.NOT_CLOCKED_IN);
            }
        } catch (err) {
            console.error('Failed to fetch status:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchStatus();
        } else {
            setClockStatus(CLOCK_STATES.NOT_CLOCKED_IN);
            setLoading(false);
        }
    }, [user]);

    const handleClockIn = async () => {
        setLoading(true);
        try {
            await clockIn();
            setClockStatus(CLOCK_STATES.CLOCKED_IN);
            showToast('Successfully clocked in!', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to clock in.';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleStartBreak = async () => {
        setLoading(true);
        try {
            await startBreak();
            setClockStatus(CLOCK_STATES.ON_BREAK);
            showToast('Enjoy your lunch break!', 'info');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to start break.';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEndBreak = async () => {
        setLoading(true);
        try {
            await endBreak();
            setClockStatus(CLOCK_STATES.BREAK_ENDED);
            showToast('Welcome back!', 'info');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to end break.';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleClockOut = async () => {
        setLoading(true);
        try {
            const data = await clockOut();
            if (data.requires_confirmation) {
                setConfirmData({ message: data.message });
                return;
            }
            setClockStatus(CLOCK_STATES.CLOCKED_OUT);
            showToast('Clocked out successfully.', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to clock out.';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmClockOut = async () => {
        setConfirmData(null);
        setLoading(true);
        try {
            await clockOut(true);
            setClockStatus(CLOCK_STATES.CLOCKED_OUT);
            showToast('Clocked out successfully.', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to clock out.';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const value = {
        clockStatus,
        loading,
        fetchStatus,
        handleClockIn,
        handleStartBreak,
        handleEndBreak,
        handleClockOut,
    };

    return (
        <TimeTrackContext.Provider value={value}>
            {children}
            {confirmData && (
                <ConfirmModal
                    title="Clock out early?"
                    message={confirmData.message}
                    confirmLabel="Yes, clock out"
                    cancelLabel="Stay"
                    onConfirm={handleConfirmClockOut}
                    onCancel={() => setConfirmData(null)}
                />
            )}
        </TimeTrackContext.Provider>
    );
};

export const useTimeTrack = () => {
    const context = useContext(TimeTrackContext);
    if (!context) {
        throw new Error('useTimeTrack must be used within a TimeTrackProvider');
    }
    return context;
};
