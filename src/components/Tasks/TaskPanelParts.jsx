import React from 'react';
import { RefreshCw } from 'lucide-react';

/** Icon-only refresh button for a panel header. */
export const RefreshButton = ({ refreshing, onRefresh }) => (
    <button
        type="button"
        className={`q-icon-btn${refreshing ? ' spinning' : ''}`}
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh tasks"
        title="Refresh"
    >
        <RefreshCw size={14} />
    </button>
);

/**
 * Ongoing / Complete style sub-tabs inside a panel.
 * options: [{ id, label, count }]
 */
export const TaskSegments = ({ label, options, value, onChange }) => (
    <div className="q-segmented" role="group" aria-label={label}>
        {options.map(opt => (
            <button
                key={opt.id}
                type="button"
                className="q-segment"
                aria-pressed={value === opt.id}
                onClick={() => onChange(opt.id)}
            >
                {opt.label}
                <span className="q-count">{opt.count}</span>
            </button>
        ))}
    </div>
);

/** A list of task rows, or one muted sentence when empty. */
export const TaskRows = ({ tasks, empty, children }) =>
    tasks.length === 0
        ? <p className="q-empty">{empty}</p>
        : <ul className="q-list task-list">{tasks.map(children)}</ul>;
