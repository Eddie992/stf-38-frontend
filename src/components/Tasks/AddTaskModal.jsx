import React, { useState } from 'react';
import Button from '../common/Button';
import { createTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import './TaskModal.css';

const AddTaskModal = ({ onClose, onCreated }) => {
    const { showToast } = useToast();
    const [form, setForm] = useState({ title: '', due_date: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        setLoading(true);
        try {
            const payload = { title: form.title.trim() };
            if (form.due_date) payload.due_date = form.due_date;
            await createTask(payload);
            showToast('Task added successfully', 'success');
            onCreated();
            onClose();
        } catch {
            showToast('Failed to add task', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add Personal Task</h2>
                    <button type="button" className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="add-task-title">Title <span className="required">*</span></label>
                        <input
                            type="text"
                            id="add-task-title"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="What needs to be done?"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="add-task-due_date">Due Date (optional)</label>
                        <input
                            type="date"
                            id="add-task-due_date"
                            name="due_date"
                            value={form.due_date}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button variant="black" type="submit" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddTaskModal;
