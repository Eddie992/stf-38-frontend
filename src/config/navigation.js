import { LayoutDashboard, Clock, CheckSquare, Settings, Users, BookUser } from 'lucide-react';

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
        label: 'Directory',
        path: '/directory',
        icon: BookUser,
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

/** Nav item for a URL, including sub-pages (/directory/branches/2 -> Directory). */
export const findNavItem = (pathname) =>
    NAV_ITEMS.find(item => pathname === item.path || pathname.startsWith(`${item.path}/`));
