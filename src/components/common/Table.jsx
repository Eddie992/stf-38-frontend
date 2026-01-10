import React from 'react';
import './Table.css';

/**
 * Enterprise Table Component
 * @param {Array} columns - Array of objects { header, accessor, className }
 * @param {Array} data - Array of data objects
 * @param {React.ReactNode} footer - Optional footer content
 */
const Table = ({ columns, data, footer }) => {
    return (
        <div className="common-table-container">
            <table className="common-table">
                <thead>
                    <tr>
                        {columns.map((col, index) => (
                            <th key={index} className={col.className || ''}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.length > 0 ? (
                        data.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                                {columns.map((col, colIndex) => (
                                    <td key={colIndex} className={col.className || ''}>
                                        {/* Render custom cell content if 'render' function is provided, else use accessor */}
                                        {col.render ? col.render(row) : row[col.accessor]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={columns.length} className="text-center py-4">
                                No data available
                            </td>
                        </tr>
                    )}
                </tbody>
                {footer && (
                    <tfoot>
                        {footer}
                    </tfoot>
                )}
            </table>
        </div>
    );
};

export default Table;
