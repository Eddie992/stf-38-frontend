import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import Card from '../common/Card';
import { getEmployees, getEmployeeDetail } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import '../../components/Tasks/TaskModal.css';

// ── Person detail modal ────────────────────────────────────────────────────
const PersonDetailModal = ({ person, onClose }) => (
    <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
                <h2>Employee Details</h2>
                <button className="modal-close" onClick={onClose}>✕</button>
            </div>
            <div className="person-detail-body">
                <div className="person-avatar-lg">
                    {person.first_name?.[0]}{person.last_name?.[0]}
                </div>
                <h3 className="person-name">{person.first_name} {person.last_name}</h3>
                {person.position && <p className="person-position">{person.position}</p>}

                <div className="person-detail-grid">
                    {person.department && (
                        <div className="detail-row">
                            <span className="detail-label">Department</span>
                            <span>{person.department}</span>
                        </div>
                    )}
                    {person.unit && (
                        <div className="detail-row">
                            <span className="detail-label">Unit</span>
                            <span>{person.unit}</span>
                        </div>
                    )}
                    {person.email && (
                        <div className="detail-row">
                            <span className="detail-label">Email</span>
                            <a href={`mailto:${person.email}`} className="detail-link">{person.email}</a>
                        </div>
                    )}
                    {person.phone && (
                        <div className="detail-row">
                            <span className="detail-label">Phone</span>
                            <span>{person.phone}</span>
                        </div>
                    )}
                    {person.employee_id && (
                        <div className="detail-row">
                            <span className="detail-label">Employee ID</span>
                            <span>{person.employee_id}</span>
                        </div>
                    )}
                    {person.grade && (
                        <div className="detail-row">
                            <span className="detail-label">Grade</span>
                            <span>{person.grade}</span>
                        </div>
                    )}
                </div>
            </div>
            <div className="modal-footer" style={{ padding: '0 24px 20px' }}>
                <button
                    className="common-btn btn-ghost btn-md"
                    onClick={onClose}
                >Close</button>
            </div>
        </div>
    </div>
);

// ── Main component ──────────────────────────────────────────────────────────
const EmployeeDirectory = () => {
    const { showToast } = useToast();
    const [departments, setDepartments] = useState([]);   // [{ name, employees[] }]
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [openDepts, setOpenDepts] = useState({});       // { deptName: bool }
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [personCache, setPersonCache] = useState({});   // id → full detail
    const [personLoading, setPersonLoading] = useState(null); // id being fetched

    const fetchDirectory = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const list = await getEmployees();

            // Fetch details for all employees in parallel; fall back gracefully
            const results = await Promise.allSettled(
                list.map(emp => getEmployeeDetail(emp.id))
            );

            // Build enriched employee list
            const enriched = list.map((emp, i) => {
                const result = results[i];
                const detail = result.status === 'fulfilled' ? result.value : null;
                return {
                    ...emp,
                    department: detail?.department || 'Other',
                    position: detail?.position || '',
                    unit: detail?.unit || '',
                    phone: detail?.phone || '',
                    employee_id: detail?.employee_id || '',
                    grade: detail?.grade || '',
                    _hasDetail: result.status === 'fulfilled',
                };
            });

            // Cache all enriched data
            const cache = {};
            enriched.forEach(e => { cache[e.id] = e; });
            setPersonCache(cache);

            // Group by department (sorted alphabetically, "Other" last)
            const deptMap = {};
            enriched.forEach(emp => {
                const dept = emp.department;
                if (!deptMap[dept]) deptMap[dept] = [];
                deptMap[dept].push(emp);
            });

            const sorted = Object.entries(deptMap)
                .sort(([a], [b]) => {
                    if (a === 'Other') return 1;
                    if (b === 'Other') return -1;
                    return a.localeCompare(b);
                })
                .map(([name, employees]) => ({ name, employees }));

            setDepartments(sorted);
        } catch (err) {
            showToast('Failed to load directory', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchDirectory(); }, [fetchDirectory]);

    const toggleDept = (name) => {
        setOpenDepts(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const handlePersonClick = async (emp) => {
        // Use cached detail if already fetched, otherwise fetch fresh
        if (personCache[emp.id]?._hasDetail) {
            setSelectedPerson(personCache[emp.id]);
            return;
        }
        setPersonLoading(emp.id);
        try {
            const detail = await getEmployeeDetail(emp.id);
            const enriched = { ...emp, ...detail, _hasDetail: true };
            setPersonCache(prev => ({ ...prev, [emp.id]: enriched }));
            setSelectedPerson(enriched);
        } catch {
            // Show whatever we have (public info)
            setSelectedPerson(emp);
        } finally {
            setPersonLoading(null);
        }
    };

    // Filter: match search across all departments
    const filtered = search.trim()
        ? departments.map(dept => ({
            ...dept,
            employees: dept.employees.filter(emp => {
                const name = `${emp.first_name} ${emp.last_name}`.toLowerCase();
                const q = search.toLowerCase();
                return name.includes(q) || emp.email.toLowerCase().includes(q) ||
                    emp.position.toLowerCase().includes(q);
            }),
        })).filter(dept => dept.employees.length > 0)
        : departments;

    return (
        <>
            <Card
                title="Employee Directory"
                className="directory-card"
                actions={
                    <button
                        className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                        onClick={() => fetchDirectory(true)}
                        disabled={refreshing}
                        title="Refresh"
                    >
                        <RefreshCw size={14} />
                    </button>
                }
            >
                <input
                    type="text"
                    className="directory-search"
                    placeholder="Search by name, title or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                {loading ? (
                    <p className="text-light">Loading directory...</p>
                ) : filtered.length === 0 ? (
                    <p className="text-light">No employees found.</p>
                ) : (
                    <div className="dept-list">
                        {filtered.map(dept => {
                            const isOpen = search.trim() ? true : !!openDepts[dept.name];
                            return (
                                <div key={dept.name} className="dept-group">
                                    {/* Department header */}
                                    <div
                                        className="dept-header"
                                        onClick={() => !search.trim() && toggleDept(dept.name)}
                                    >
                                        <div className="dept-header-left">
                                            <span className="dept-icon">🏢</span>
                                            <span className="dept-name">{dept.name}</span>
                                            <span className="dept-count">{dept.employees.length}</span>
                                        </div>
                                        {!search.trim() && (
                                            <span className="dept-chevron">{isOpen ? '▲' : '▼'}</span>
                                        )}
                                    </div>

                                    {/* Expanded employee list */}
                                    {isOpen && (
                                        <div className="dept-employees">
                                            {dept.employees.map(emp => (
                                                <div
                                                    key={emp.id}
                                                    className="dept-employee-row"
                                                    onClick={() => handlePersonClick(emp)}
                                                >
                                                    <div className="directory-avatar sm">
                                                        {emp.first_name?.[0]}{emp.last_name?.[0]}
                                                    </div>
                                                    <div className="dept-emp-info">
                                                        <span className="dept-emp-name">
                                                            {emp.first_name} {emp.last_name}
                                                            {personLoading === emp.id && (
                                                                <span className="loading-dot"> ···</span>
                                                            )}
                                                        </span>
                                                        {emp.position && (
                                                            <span className="dept-emp-title">{emp.position}</span>
                                                        )}
                                                    </div>
                                                    <span className="dept-emp-arrow">›</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {selectedPerson && (
                <PersonDetailModal
                    person={selectedPerson}
                    onClose={() => setSelectedPerson(null)}
                />
            )}
        </>
    );
};

export default EmployeeDirectory;
