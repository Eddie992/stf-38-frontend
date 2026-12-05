import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Phone, MapPin, Search, Plus, Upload, Download, Pencil, Trash2, Users, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';
import ConfirmModal from '../common/ConfirmModal';
import ExtensionFormModal from './ExtensionFormModal';
import ImportExtensionsModal from './ImportExtensionsModal';
import OfficersModal from './OfficersModal';
import { getBranch, deleteExtension, exportBranch, apiError } from '../../api/directory';
import { useToast } from '../../context/ToastContext';
import '../Tasks/TaskModal.css';

const BranchDetailModal = ({ branchId, onClose, onChanged }) => {
    const { showToast } = useToast();
    const [branch, setBranch] = useState(null);
    const [query, setQuery] = useState('');
    const [form, setForm] = useState(null);         // null | {} (add) | extension (edit)
    const [showImport, setShowImport] = useState(false);
    const [showOfficers, setShowOfficers] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const load = useCallback(() => {
        getBranch(branchId)
            .then(setBranch)
            .catch(err => showToast(apiError(err, 'Could not load branch'), 'error'));
    }, [branchId, showToast]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && !form && !showImport && !showOfficers && !confirmDelete) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [form, showImport, showOfficers, confirmDelete, onClose]);

    const refresh = () => { load(); onChanged(); };

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = branch?.extensions || [];
        return q ? list.filter(e => `${e.position} ${e.extension} ${e.notes}`.toLowerCase().includes(q)) : list;
    }, [branch, query]);

    const doDelete = async () => {
        const ext = confirmDelete;
        setConfirmDelete(null);
        try {
            await deleteExtension(branch.id, ext.id);
            showToast(`Removed ${ext.position}`, 'success');
            refresh();
        } catch (err) {
            showToast(apiError(err, 'Could not remove'), 'error');
        }
    };

    const canEdit = branch?.can_edit;
    const lastImport = branch?.recent_imports?.[0];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box dir-modal-wide branch-detail" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{branch?.name || 'Loading...'}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                {branch && (
                    <div className="branch-detail-body">
                        <div className="branch-detail-meta">
                            {(branch.town || branch.region) && (
                                <span><MapPin size={13} /> {[branch.town, branch.region && `${branch.region} Region`].filter(Boolean).join(' · ')}</span>
                            )}
                            {branch.main_phone && <span><Phone size={13} /> Main line {branch.main_phone}</span>}
                            {canEdit && <span className="branch-card-manage"><ShieldCheck size={12} /> You can edit</span>}
                        </div>

                        <div className="branch-detail-toolbar">
                            <div className="dir-search small">
                                <Search size={14} />
                                <input value={query} onChange={e => setQuery(e.target.value)}
                                    placeholder="Find a position or extension" />
                            </div>
                            <div className="branch-detail-actions">
                                {canEdit && (
                                    <>
                                        <Button size="sm" variant="black" icon={<Plus size={14} />} onClick={() => setForm({})}>Add</Button>
                                        <Button size="sm" variant="outline-black" icon={<Upload size={14} />} onClick={() => setShowImport(true)}>Upload file</Button>
                                    </>
                                )}
                                {branch.extensions.length > 0 && (
                                    <Button size="sm" variant="ghost" icon={<Download size={14} />} onClick={() => exportBranch(branch.id)}>Export</Button>
                                )}
                            </div>
                        </div>

                        {branch.extensions.length === 0 ? (
                            <div className="dir-empty">
                                <p>No extensions have been added for this branch yet.</p>
                                {canEdit ? (
                                    <p className="dir-hint">Upload the branch's extension list, or add positions one by one.</p>
                                ) : (
                                    <p className="dir-hint">The branch admin or Service Centre officer can add them.</p>
                                )}
                            </div>
                        ) : (
                            <div className="dir-ext-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Position</th>
                                            <th>Extension</th>
                                            {canEdit && <th aria-label="Actions" />}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map(e => (
                                            <tr key={e.id}>
                                                <td>
                                                    <div className="ext-position">{e.position}</div>
                                                    {e.notes && <div className="ext-notes">{e.notes}</div>}
                                                </td>
                                                <td className="mono ext-number">{e.extension}</td>
                                                {canEdit && (
                                                    <td className="ext-row-actions">
                                                        <button title="Amend" onClick={() => setForm(e)}><Pencil size={14} /></button>
                                                        <button title="Remove" className="danger" onClick={() => setConfirmDelete(e)}><Trash2 size={14} /></button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                        {rows.length === 0 && (
                                            <tr><td colSpan={3} className="dir-hint">No match for "{query}".</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="branch-detail-footer">
                            <div>
                                <Users size={13} />{' '}
                                {branch.officers.length
                                    ? <>Officers: {branch.officers.map(o => o.name).join(', ')}</>
                                    : 'No branch officer assigned'}
                                {branch.is_directory_admin && (
                                    <button className="dir-link" onClick={() => setShowOfficers(true)}>Manage</button>
                                )}
                            </div>
                            {lastImport && (
                                <div>Last upload: {lastImport.filename} by {lastImport.uploaded_by_name || 'unknown'}, {new Date(lastImport.created_at).toLocaleDateString()}</div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div onClick={e => e.stopPropagation()}>
                {form && (
                    <ExtensionFormModal branch={branch} extension={form.id ? form : null}
                        onClose={() => setForm(null)} onSaved={refresh} />
                )}
                {showImport && (
                    <ImportExtensionsModal branch={branch} onClose={() => setShowImport(false)} onImported={refresh} />
                )}
                {showOfficers && (
                    <OfficersModal branch={branch} onClose={() => setShowOfficers(false)} onSaved={refresh} />
                )}
                {confirmDelete && (
                    <ConfirmModal
                        title="Remove extension?"
                        message={`${confirmDelete.position} (ext. ${confirmDelete.extension}) will be removed from ${branch.name}.`}
                        confirmLabel="Remove"
                        onConfirm={doDelete}
                        onCancel={() => setConfirmDelete(null)}
                    />
                )}
            </div>
        </div>
    );
};

export default BranchDetailModal;
