import React from 'react';
import Button from './Button';
import '../Tasks/TaskModal.css';

const ConfirmModal = ({ title, message, confirmLabel = 'Yes', cancelLabel = 'Cancel', onConfirm, onCancel }) => (
    <div className="modal-overlay" onClick={onCancel}>
        <div className="modal-box" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
                <h2>{title}</h2>
                <button className="modal-close" onClick={onCancel} aria-label="Close">✕</button>
            </div>
            <div style={{ padding: '1rem 1.5rem 0.5rem', color: 'var(--on-surface-muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                {message}
            </div>
            <div className="modal-footer" style={{ padding: '1rem 1.5rem 1.5rem' }}>
                <Button variant="ghost" onClick={onCancel} type="button">{cancelLabel}</Button>
                <Button variant="black" onClick={onConfirm} type="button">{confirmLabel}</Button>
            </div>
        </div>
    </div>
);

export default ConfirmModal;
