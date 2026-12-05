import React, { useState } from 'react';
import Button from '../common/Button';
import ServiceCentreSelect from './ServiceCentreSelect';
import { setMyServiceCentre, apiError } from '../../api/directory';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

/** Settings section: change the service centre you work at (decides which announcements you see). */
const MyServiceCentreForm = () => {
    const { user, refreshUser } = useAuth();
    const { showToast } = useToast();
    const current = user?.service_centre ? String(user.service_centre) : '';
    const [value, setValue] = useState(current);
    const [saving, setSaving] = useState(false);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setMyServiceCentre(value);
            await refreshUser();
            showToast('Service centre updated', 'success');
        } catch (err) {
            showToast(apiError(err, 'Could not save'), 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={save} className="settings-service-centre">
            <h2 className="q-panel-title settings-section-title">Service centre</h2>
            <div className="form-group">
                <label htmlFor="settings-service-centre">Where you work</label>
                <ServiceCentreSelect id="settings-service-centre" value={value}
                    onChange={e => setValue(e.target.value)} required />
                <small className="dir-hint">You will see company-wide announcements and this centre's announcements.</small>
            </div>
            <div className="form-actions">
                <Button variant="black" size="sm" type="submit" disabled={saving || !value || value === current}>
                    {saving ? 'Saving...' : 'Save Service Centre'}
                </Button>
            </div>
        </form>
    );
};

export default MyServiceCentreForm;
