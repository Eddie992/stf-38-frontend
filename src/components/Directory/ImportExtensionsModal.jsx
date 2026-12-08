import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Upload, Download, AlertTriangle } from 'lucide-react';
import Button from '../common/Button';
import {
    importExtensions, downloadTemplate, ACCEPTED_FILE_TYPES, apiError,
} from '../../api/directory';
import { useToast } from '../../context/ToastContext';
import '../Tasks/TaskModal.css';

const ACTION_LABEL = { create: 'New', update: 'Changed', unchanged: 'Same' };

/**
 * Two steps: choose a file -> preview what will change -> confirm.
 * Nothing is saved until the user confirms the preview.
 */
const ImportExtensionsModal = ({ branch, onClose, onImported }) => {
    const { showToast } = useToast();
    const inputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [mode, setMode] = useState('merge');
    const [preview, setPreview] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [dragging, setDragging] = useState(false);

    const pick = (f) => {
        if (!f) return;
        setFile(f);
        setPreview(null);
        setError('');
    };

    const runPreview = async () => {
        setBusy(true);
        setError('');
        try {
            setPreview(await importExtensions(branch.public_id, file, { mode, dryRun: true }));
        } catch (err) {
            setError(apiError(err, 'Could not read the file'));
        } finally {
            setBusy(false);
        }
    };

    const commit = async () => {
        setBusy(true);
        try {
            const res = await importExtensions(branch.public_id, file, { mode, dryRun: false });
            const s = res.summary;
            showToast(`Imported: ${s.created} new, ${s.updated} changed${s.removed ? `, ${s.removed} removed` : ''}`, 'success');
            onImported();
            onClose();
        } catch (err) {
            setError(apiError(err, 'Import failed'));
        } finally {
            setBusy(false);
        }
    };

    const s = preview?.summary;
    const changes = s ? s.created + s.updated + s.removed : 0;
    const confirmLabel = changes > 0
        ? `Confirm ${changes} change${changes === 1 ? '' : 's'}`
        : s?.reordered ? 'Apply new order' : 'Nothing to change';

    return (
        <div className="modal-overlay nested" onClick={onClose}>
            <div className="modal-box dir-modal-wide" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Upload extensions · {branch.name}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="modal-form">
                    {!preview && (
                        <>
                            <div
                                className={`dir-dropzone${dragging ? ' dragging' : ''}`}
                                onClick={() => inputRef.current?.click()}
                                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
                            >
                                <FileSpreadsheet size={28} />
                                {file ? (
                                    <strong>{file.name}</strong>
                                ) : (
                                    <>
                                        <strong>Drop a file here or click to choose</strong>
                                        <span>Excel (.xlsx, .xls), LibreOffice (.ods) or CSV. Max 5 MB.</span>
                                    </>
                                )}
                                <input ref={inputRef} type="file" accept={ACCEPTED_FILE_TYPES} hidden
                                    onChange={(e) => pick(e.target.files[0])} />
                            </div>

                            <p className="dir-hint">
                                The file needs a <b>Position</b> column and an <b>Extension</b> column
                                (names like "Designation" or "Ext No." also work).
                                Positions are listed Service Centre Manager first, then Leadership, then Staff,
                                keeping your file's order inside each group. Optional columns: <b>Level</b>{' '}
                                (to set the group yourself) and <b>Branch</b> (rows for other branches are ignored).{' '}
                                <button type="button" className="dir-link" onClick={() => downloadTemplate('xlsx')}>
                                    <Download size={12} /> Download template
                                </button>
                            </p>

                            <div className="dir-mode">
                                <label className={mode === 'merge' ? 'active' : ''}>
                                    <input type="radio" name="mode" value="merge" checked={mode === 'merge'}
                                        onChange={() => setMode('merge')} />
                                    <span><b>Add and update</b> Keep positions that are not in the file.</span>
                                </label>
                                <label className={mode === 'replace' ? 'active' : ''}>
                                    <input type="radio" name="mode" value="replace" checked={mode === 'replace'}
                                        onChange={() => setMode('replace')} />
                                    <span><b>Replace all</b> Remove positions that are not in the file.</span>
                                </label>
                            </div>
                        </>
                    )}

                    {preview && (
                        <>
                            <div className="dir-summary">
                                <span className="pill green">{s.created} new</span>
                                <span className="pill blue">{s.updated} changed</span>
                                <span className="pill gray">{s.unchanged} same</span>
                                {s.removed > 0 && <span className="pill red">{s.removed} removed</span>}
                                {s.skipped > 0 && <span className="pill yellow">{s.skipped} skipped</span>}
                                {s.reordered && <span className="pill blue">order changed</span>}
                            </div>

                            {(preview.errors.length > 0 || preview.warnings.length > 0) && (
                                <div className="dir-issues">
                                    {preview.errors.map((e, i) => (
                                        <div key={`e${i}`} className="dir-issue error">
                                            <AlertTriangle size={12} /> Line {e.line}: {e.message}
                                        </div>
                                    ))}
                                    {preview.warnings.map((w, i) => (
                                        <div key={`w${i}`} className="dir-issue">{w}</div>
                                    ))}
                                </div>
                            )}

                            <div className="dir-preview-table">
                                <table>
                                    <thead>
                                        <tr><th>Position</th><th>Extension</th><th>Level</th><th></th></tr>
                                    </thead>
                                    <tbody>
                                        {preview.rows.map(r => (
                                            <tr key={r.line} className={r.action}>
                                                <td>{r.position}</td>
                                                <td className="mono">
                                                    {r.action === 'update' && r.previous_extension !== r.extension && (
                                                        <s>{r.previous_extension}</s>
                                                    )} {r.extension}
                                                </td>
                                                <td className="level-cell">{r.level_label}</td>
                                                <td><span className={`tag ${r.action}`}>{ACTION_LABEL[r.action]}</span></td>
                                            </tr>
                                        ))}
                                        {preview.removed.map(r => (
                                            <tr key={`rm-${r.position}`} className="removed">
                                                <td>{r.position}</td>
                                                <td className="mono">{r.extension}</td>
                                                <td />
                                                <td><span className="tag removed">Removed</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {error && <p className="dir-form-error">{error}</p>}

                    <div className="modal-footer">
                        {preview ? (
                            <>
                                <Button variant="ghost" onClick={() => setPreview(null)} disabled={busy}>Back</Button>
                                <Button variant="black" onClick={commit} disabled={busy || (changes === 0 && !s.reordered)}>
                                    {busy ? 'Saving...' : confirmLabel}
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" onClick={onClose}>Cancel</Button>
                                <Button variant="black" onClick={runPreview} disabled={!file || busy}
                                    icon={<Upload size={14} />}>
                                    {busy ? 'Reading...' : 'Preview'}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImportExtensionsModal;
