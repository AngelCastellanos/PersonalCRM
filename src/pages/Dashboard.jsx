import React from 'react';
import { KeepInTouch } from '../components/dashboard/KeepInTouch';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { NetworkingGoals } from '../components/dashboard/NetworkingGoals';
import { AIWeeklySummary } from '../components/dashboard/AIWeeklySummary';

export function Dashboard() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">Welcome back to your personal network.</p>
                </div>
                <AIWeeklySummary />
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content Area - 2/3 width */}
                <div className="md:col-span-2 space-y-8">
                    <NetworkingGoals />
                    <KeepInTouch />
                </div>

                {/* Sidebar Area - 1/3 width */}
                <div className="md:col-span-1">
                    <RecentActivity />
                </div>
            </div>
        </div>
    );
}
