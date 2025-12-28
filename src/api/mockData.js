// Mock data for testing the frontend without backend

// Mock users
export const mockUsers = {
    employee: {
        username: 'employee',
        password: 'demo',
        user: {
            id: 1,
            username: 'employee',
            name: 'John Doe',
            role: 'employee',
        },
    },
    supervisor: {
        username: 'supervisor',
        password: 'demo',
        user: {
            id: 2,
            username: 'supervisor',
            name: 'Jane Smith',
            role: 'supervisor',
        },
    },
};

// Mock time records
export const mockTimeRecords = [
    {
        id: 1,
        employee_name: 'John Doe',
        date: '2025-12-21',
        clock_in: '2025-12-21T09:00:00Z',
        clock_out: '2025-12-21T17:30:00Z',
        overtime_hours: 0.5,
        status: 'approved',
        note: 'Regular workday',
    },
    {
        id: 2,
        employee_name: 'John Doe',
        date: '2025-12-20',
        clock_in: '2025-12-20T08:45:00Z',
        clock_out: '2025-12-20T18:00:00Z',
        overtime_hours: 1,
        status: 'pending',
        note: 'Worked on urgent project',
    },
    {
        id: 3,
        employee_name: 'John Doe',
        date: '2025-12-19',
        clock_in: '2025-12-19T09:00:00Z',
        clock_out: '2025-12-19T17:00:00Z',
        overtime_hours: 0,
        status: 'approved',
        note: '',
    },
    {
        id: 4,
        employee_name: 'Sarah Johnson',
        date: '2025-12-21',
        clock_in: '2025-12-21T08:30:00Z',
        clock_out: '2025-12-21T17:00:00Z',
        overtime_hours: 0,
        status: 'pending',
        note: '',
    },
    {
        id: 5,
        employee_name: 'Mike Wilson',
        date: '2025-12-21',
        clock_in: '2025-12-21T09:15:00Z',
        clock_out: '2025-12-21T18:30:00Z',
        overtime_hours: 1.25,
        status: 'pending',
        note: 'Extended shift for project deadline',
    },
    {
        id: 6,
        employee_name: 'Emily Davis',
        date: '2025-12-20',
        clock_in: '2025-12-20T09:00:00Z',
        clock_out: '2025-12-20T17:00:00Z',
        overtime_hours: 0,
        status: 'approved',
        note: '',
    },
];

// Mock pending approvals
export const mockPendingApprovals = mockTimeRecords.filter(
    (record) => record.status === 'pending'
);

// Helper to simulate API delay
export const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock API responses
export const mockAPI = {
    login: async (credentials) => {
        await delay();

        const user = Object.values(mockUsers).find(
            (u) => u.username === credentials.username && u.password === credentials.password
        );

        if (!user) {
            throw {
                response: {
                    data: {
                        message: 'Invalid credentials',
                    },
                },
            };
        }

        return {
            data: {
                access: 'mock_access_token_' + user.user.role,
                refresh: 'mock_refresh_token_' + user.user.role,
                user: user.user,
            },
        };
    },

    logout: async () => {
        await delay(200);
        return { data: { message: 'Logged out successfully' } };
    },

    clockIn: async () => {
        await delay();
        return {
            data: {
                id: Date.now(),
                clock_in: new Date().toISOString(),
                message: 'Clocked in successfully',
            },
        };
    },

    clockOut: async () => {
        await delay();
        return {
            data: {
                id: Date.now(),
                clock_out: new Date().toISOString(),
                message: 'Clocked out successfully',
            },
        };
    },

    getMyRecords: async () => {
        await delay();
        return {
            data: mockTimeRecords.filter((r) => r.employee_name === 'John Doe'),
        };
    },

    getAllRecords: async () => {
        await delay();
        return { data: mockTimeRecords };
    },

    getPendingApprovals: async () => {
        await delay();
        return { data: mockPendingApprovals };
    },

    approveRecord: async (recordId) => {
        await delay();
        const record = mockTimeRecords.find((r) => r.id === recordId);
        if (record) {
            record.status = 'approved';
        }
        return { data: { message: 'Record approved successfully' } };
    },

    rejectRecord: async (recordId, reason) => {
        await delay();
        const record = mockTimeRecords.find((r) => r.id === recordId);
        if (record) {
            record.status = 'rejected';
            record.rejection_reason = reason;
        }
        return { data: { message: 'Record rejected successfully' } };
    },

    addNote: async (recordId, note) => {
        await delay();
        const record = mockTimeRecords.find((r) => r.id === recordId);
        if (record) {
            record.note = note;
        }
        return { data: { message: 'Note added successfully' } };
    },
};
