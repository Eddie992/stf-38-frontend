import React, { useState } from 'react';
import Button from '../common/Button';
import ServiceCentreSelect from './ServiceCentreSelect';
import { setMyServiceCentre, apiError } from '../../api/directory';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import '../Tasks/TaskModal.css';
import '../../pages/Directory.css';

/**
 * Asked once of signed-in, approved staff who have no service centre yet
 * (everyone who joined before announcements became service-centre based).
 */
const ServiceCentrePrompt = () => {
    const { user, refreshUser } = useAuth();
    const { showToast } = useToast();
    const [value, setValue] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    if (!user || !user.is_approved || user.service_centre) return null;

    const save = async (e) => {
        e.preventDefault();
        if (!value) return;
        setSaving(true);
        setError('');
        try {
            await setMyServiceCentre(value);
            await refreshUser();
            showToast('Service centre saved', 'success');
        } catch (err) {
            setError(apiError(err, 'Could not save'));
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay nested" role="dialog" aria-modal="true" aria-labelledby="sc-prompt-title">
            <div className="modal-box">
                <div className="modal-header">
                    <h2 id="sc-prompt-title">Which service centre do you work at?</h2>
                </div>
                <form className="modal-form" onSubmit={save}>
                    <p className="dir-hint">
                        Announcements are now sent per service centre. Choose yours so you see the ones meant for you.
                        You can change it later in Settings.
                    </p>
                    <div className="form-group">
                        <ServiceCentreSelect value={value} onChange={e => setValue(e.target.value)} required />
                    </div>
                    {error && <p className="dir-form-error">{error}</p>}
                    <div className="modal-footer">
                        <Button variant="black" type="submit" disabled={!value || saving}>
                            {saving ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ServiceCentrePrompt;
