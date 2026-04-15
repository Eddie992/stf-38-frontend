import React, { useState } from 'react';
import Button from '../common/Button';
import { createTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import './TaskModal.css';

const AssignTaskModal = ({ employees, onClose, onCreated }) => {
    const { showToast } = useToast();
    const [form, setForm] = useState({
        title: '',
        description: '',
        assigned_to: '',
        due_date: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.assigned_to) return;
        setLoading(true);
        try {
            const payload = {
                title: form.title.trim(),
                assigned_to: parseInt(form.assigned_to),
            };
            if (form.description.trim()) payload.description = form.description.trim();
            if (form.due_date) payload.due_date = form.due_date;
            await createTask(payload);
            showToast('Task assigned successfully', 'success');
            onCreated();
            onClose();
        } catch (err) {
            showToast('Failed to assign task', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Assign Task</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Title <span className="required">*</span></label>
                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Task title"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Description (optional)</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe the task..."
                            rows={3}
                        />
                    </div>
                    <div className="form-group">
                        <label>Assign To <span className="required">*</span></label>
                        <select
                            name="assigned_to"
                            value={form.assigned_to}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select employee...</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.first_name} {emp.last_name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Due Date (optional)</label>
                        <input
                            type="date"
                            name="due_date"
                            value={form.due_date}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button variant="black" type="submit" disabled={loading}>
                            {loading ? 'Assigning...' : 'Assign Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignTaskModal;
