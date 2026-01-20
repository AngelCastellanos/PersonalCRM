import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCircle, Settings, Plus, UserPlus } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Sidebar({ onAction }) {
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Users, label: 'Contacts', path: '/contacts' },
        { icon: UserCircle, label: 'Profile', path: '/profile' }, // Placeholder
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="w-64 border-r border-border h-screen bg-background flex flex-col sticky top-0 hidden md:flex">
            <div className="p-6 border-b border-border">
                <h1 className="text-lg font-semibold tracking-tight">Personal CRM</h1>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-secondary text-primary"
                                    : "text-muted-foreground hover:text-primary hover:bg-secondary/50"
                            )
                        }
                    >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-border space-y-2">
                <button
                    onClick={() => onAction('log-interaction')}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Log Interaction
                </button>
                <button
                    onClick={() => onAction('add-contact')}
                    className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors"
                >
                    <UserPlus className="w-4 h-4" />
                    Add Contact
                </button>
            </div>
        </aside>
    );
}
