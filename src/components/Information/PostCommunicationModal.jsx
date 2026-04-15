import React, { useState } from 'react';
import Button from '../common/Button';
import { createCommunication, updateCommunication } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import '../../components/Tasks/TaskModal.css';

const PostCommunicationModal = ({ onClose, onSaved, existing = null }) => {
    const { showToast } = useToast();
    const { isSupervisor } = useAuth();
    const isEdit = existing !== null;

    const [form, setForm] = useState({
        title: existing?.title || '',
        body: existing?.body || '',
        scope: existing?.scope || 'department',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.body.trim()) return;
        setLoading(true);
        try {
            const payload = {
                title: form.title.trim(),
                body: form.body.trim(),
                scope: form.scope,
            };
            if (isEdit) {
                await updateCommunication(existing.id, payload);
                showToast('Communication updated', 'success');
            } else {
                await createCommunication(payload);
                showToast('Communication posted', 'success');
            }
            onSaved();
            onClose();
        } catch (err) {
            showToast(isEdit ? 'Failed to update' : 'Failed to post', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isEdit ? 'Edit Communication' : 'New Communication'}</h2>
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
                    {isSupervisor() && (
                        <div className="form-group">
                            <label>Audience</label>
                            <div className="scope-toggle">
                                <label className={`scope-option ${form.scope === 'department' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="scope"
                                        value="department"
                                        checked={form.scope === 'department'}
                                        onChange={handleChange}
                                    />
                                    Department
                                </label>
                                <label className={`scope-option ${form.scope === 'company' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="scope"
                                        value="company"
                                        checked={form.scope === 'company'}
                                        onChange={handleChange}
                                    />
                                    Company-wide
                                </label>
                            </div>
                        </div>
                    )}
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button variant="black" type="submit" disabled={loading}>
                            {loading ? (isEdit ? 'Saving...' : 'Posting...') : (isEdit ? 'Save Changes' : 'Post')}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PostCommunicationModal;
