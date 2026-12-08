import React, { useState } from 'react';
import Button from '../common/Button';
import { addExtension, updateExtension, apiError, LEVELS } from '../../api/directory';
import { useToast } from '../../context/ToastContext';
import '../Tasks/TaskModal.css';

/** Add a position manually, or amend an existing one (pass `extension`). */
const ExtensionFormModal = ({ branch, extension, onClose, onSaved }) => {
    const { showToast } = useToast();
    const editing = Boolean(extension);
    const [form, setForm] = useState({
        position: extension?.position || '',
        extension: extension?.extension || '',
        notes: extension?.notes || '',
        level: extension?.level ? String(extension.level) : '',   // '' = work it out from the title
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const change = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const submit = async (e, addAnother = false) => {
        e.preventDefault();
        if (!form.position.trim() || !form.extension.trim()) return;
        setSaving(true);
        setError('');
        try {
            const { level, ...rest } = form;
            const payload = level ? { ...rest, level: Number(level) } : rest;
            if (editing) await updateExtension(branch.public_id, extension.id, payload);
            else await addExtension(branch.public_id, payload);
            showToast(editing ? 'Extension updated' : `Added ${form.position.trim()}`, 'success');
            onSaved();
            if (addAnother) setForm({ position: '', extension: '', notes: '', level: '' });
            else onClose();
        } catch (err) {
            setError(apiError(err, 'Could not save the extension'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay nested" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{editing ? 'Amend extension' : 'Add extension'} · {branch.name}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <form onSubmit={submit} className="modal-form">
                    <div className="form-group">
                        <label>Position <span className="required">*</span></label>
                        <input name="position" value={form.position} onChange={change}
                            placeholder="e.g. Service Centre Manager" required autoFocus />
                    </div>
                    <div className="form-group">
                        <label>Ground phone extension <span className="required">*</span></label>
                        <input name="extension" value={form.extension} onChange={change}
                            placeholder="e.g. 2101" inputMode="numeric" required />
                    </div>
                    <div className="form-group">
                        <label>Notes (optional)</label>
                        <input name="notes" value={form.notes} onChange={change}
                            placeholder="e.g. Officer name or floor" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="ext-level">Level</label>
                        <select id="ext-level" name="level" value={form.level} onChange={change}>
                            {!editing && <option value="">Automatic (from the position title)</option>}
                            {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                        </select>
                    </div>
                    {error && <p className="dir-form-error">{error}</p>}
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose}>Cancel</Button>
                        {!editing && (
                            <Button variant="outline-black" disabled={saving} onClick={(e) => submit(e, true)}>
                                Save &amp; add another
                            </Button>
                        )}
                        <Button variant="black" type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExtensionFormModal;
