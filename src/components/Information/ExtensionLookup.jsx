import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import { getExtensions, createExtension } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import '../../components/Tasks/TaskModal.css';

const PRIVILEGED_POSITIONS = [
    'administrative assistant',
    'administrator',
    'secretary',
];

const canAddExtension = (user) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    const pos = (user.position || '').toLowerCase().trim();
    return PRIVILEGED_POSITIONS.some(p => pos.includes(p));
};

// ── Add Extension Modal ─────────────────────────────────────────────────────
const AddExtensionModal = ({ onClose, onCreated }) => {
    const { showToast } = useToast();
    const [form, setForm] = useState({ department: '', extension_code: '', notes: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.department.trim() || !form.extension_code.trim()) return;
        setLoading(true);
        try {
            await createExtension({
                department: form.department.trim(),
                extension_code: form.extension_code.trim(),
                notes: form.notes.trim(),
            });
            showToast('Extension added', 'success');
            onCreated();
            onClose();
        } catch (err) {
            showToast('Failed to add extension', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add Department Extension</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Department <span className="required">*</span></label>
                        <input
                            type="text"
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                            placeholder="e.g. Human Resources"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Extension Code <span className="required">*</span></label>
                        <input
                            type="text"
                            name="extension_code"
                            value={form.extension_code}
                            onChange={handleChange}
                            placeholder="e.g. 1023"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Notes (optional)</label>
                        <input
                            type="text"
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="e.g. Mon–Fri 8am–5pm"
                        />
                    </div>
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button variant="black" type="submit" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Extension'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ── Main component ──────────────────────────────────────────────────────────
const ExtensionLookup = () => {
    const { showToast } = useToast();
    const { user } = useAuth();
    const [extensions, setExtensions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchExtensions = (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        getExtensions()
            .then(setExtensions)
            .catch(() => showToast('Failed to load extensions', 'error'))
            .finally(() => { setLoading(false); setRefreshing(false); });
    };

    useEffect(() => {
        fetchExtensions();
    }, []);

    const refreshBtn = (
        <button
            className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
            onClick={() => fetchExtensions(true)}
            disabled={refreshing}
            title="Refresh"
        >
            <RefreshCw size={14} />
        </button>
    );

    const addBtn = (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {canAddExtension(user) && (
                <Button variant="black" size="sm" onClick={() => setShowAddModal(true)}>
                    + Add
                </Button>
            )}
            {refreshBtn}
        </div>
    );

    return (
        <>
            <Card title="Department Extensions" actions={addBtn} className="extensions-card">
                {loading ? (
                    <p className="text-light">Loading...</p>
                ) : extensions.length === 0 ? (
                    <p className="text-light">No extensions listed.</p>
                ) : (
                    <div className="extensions-list">
                        {extensions.map(ext => (
                            <div key={ext.id} className="extension-item">
                                <div className="ext-left">
                                    <div className="ext-dept">{ext.department}</div>
                                    {ext.notes && <div className="ext-notes">{ext.notes}</div>}
                                </div>
                                <div className="ext-code">{ext.extension_code}</div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {showAddModal && (
                <AddExtensionModal
                    onClose={() => setShowAddModal(false)}
                    onCreated={fetchExtensions}
                />
            )}
        </>
    );
};

export default ExtensionLookup;
