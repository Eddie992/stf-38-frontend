import React, { useEffect, useState } from 'react';
import Button from '../common/Button';
import { createCommunication, updateCommunication, getAudiences } from '../../api/information';
import { apiError } from '../../api/directory';
import { useToast } from '../../context/ToastContext';
import '../../components/Tasks/TaskModal.css';

const PostCommunicationModal = ({ onClose, onSaved, existing = null }) => {
    const { showToast } = useToast();
    const isEdit = existing !== null;

    // Audience value: 'company' or 'sc:<branch id>'. Legacy department posts keep 'department'.
    const initialAudience = existing
        ? (existing.scope === 'service_centre' ? `sc:${existing.service_centre}` : existing.scope)
        : '';
    const [form, setForm] = useState({
        title: existing?.title || '',
        body: existing?.body || '',
        audience: initialAudience,
    });
    const [audiences, setAudiences] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getAudiences()
            .then(a => {
                setAudiences(a);
                if (!initialAudience) {
                    const home = a.service_centres.find(c => c.id === a.home_service_centre?.id);
                    const first = home || a.service_centres[0];
                    setForm(prev => ({ ...prev, audience: first ? `sc:${first.id}` : (a.company ? 'company' : '') }));
                }
            })
            .catch(() => setAudiences({ company: false, service_centres: [] }));
    }, [initialAudience]);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.body.trim()) return;
        setLoading(true);
        try {
            const payload = { title: form.title.trim(), body: form.body.trim() };
            if (form.audience === 'company') payload.scope = 'company';
            else if (form.audience.startsWith('sc:')) {
                payload.scope = 'service_centre';
                payload.service_centre = Number(form.audience.slice(3));
            }
            if (isEdit) {
                await updateCommunication(existing.id, payload);
                showToast('Announcement updated', 'success');
            } else {
                await createCommunication(payload);
                showToast('Announcement posted', 'success');
            }
            onSaved();
            onClose();
        } catch (err) {
            showToast(apiError(err, isEdit ? 'Failed to update' : 'Failed to post'), 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isEdit ? 'Edit Announcement' : 'New Announcement'}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Title (optional)</label>
                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Subject or title..."
                        />
                    </div>
                    <div className="form-group">
                        <label>Message <span className="required">*</span></label>
                        <textarea
                            name="body"
                            value={form.body}
                            onChange={handleChange}
                            placeholder="Write your message..."
                            rows={5}
                            required
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="comm-audience">Audience</label>
                        <select id="comm-audience" name="audience" value={form.audience} onChange={handleChange}
                            disabled={audiences === null} required>
                            {audiences === null && <option value="">Loading...</option>}
                            {form.audience === 'department' && <option value="department">{existing?.department || 'Department'} (old)</option>}
                            {audiences?.company && <option value="company">Company-wide (all service centres)</option>}
                            {audiences?.service_centres.map(c => (
                                <option key={c.id} value={`sc:${c.id}`}>{c.name}</option>
                            ))}
                            {isEdit && existing?.scope === 'service_centre'
                                && !audiences?.service_centres.some(c => c.id === existing.service_centre) && (
                                <option value={`sc:${existing.service_centre}`}>{existing.service_centre_name}</option>
                            )}
                        </select>
                    </div>
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button variant="black" type="submit" disabled={loading || !form.audience}>
                            {loading ? (isEdit ? 'Saving...' : 'Posting...') : (isEdit ? 'Save Changes' : 'Post')}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PostCommunicationModal;
