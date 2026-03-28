import { LayoutDashboard, Clock, CheckSquare, Settings, Users, MessageSquare } from 'lucide-react';

export const NAV_ITEMS = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Time Logs',
        path: '/history',
        icon: Clock,
    },
    {
        label: 'My Tasks',
        path: '/tasks',
        icon: CheckSquare,
    },
    {
        label: 'Information',
        path: '/information',
        icon: MessageSquare,
    },
    {
        label: 'Team Management',
        path: '/team-management',
        icon: Users,
        roles: ['supervisor', 'admin'],
    },
    {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
    },
];
