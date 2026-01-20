import React, { useEffect, useState } from 'react';
import { Target, Users, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function NetworkingGoals() {
    const [uniqueContacts, setUniqueContacts] = useState(0);

    useEffect(() => {
        async function fetchStats() {
            if (!supabase) return;

            // Custom query to get unique contact_ids in last 7 days
            // Supabase doesn't support 'distinct' count nicely in one go with JS client sometimes, 
            // but we can fetch unique contact_ids.
            const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

            const { data } = await supabase
                .from('interactions')
                .select('contact_id')
                .gte('date', oneWeekAgo);

            if (data) {
                const unique = new Set(data.map(i => i.contact_id));
                setUniqueContacts(unique.size);
            }
        }
        fetchStats();
    }, []);

    const weeklyGoal = 5;
    const progress = Math.min((uniqueContacts / weeklyGoal) * 100, 100);

    return (
        <div className="rounded-lg border border-border bg-card p-4 space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Weekly Goals</h2>
                <Target className="w-4 h-4 text-muted-foreground" />
            </div>

            <div>
                <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Connect with {weeklyGoal} people</span>
                    <span className="text-sm text-muted-foreground">{uniqueContacts} / {weeklyGoal}</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="p-3 bg-secondary/50 rounded-lg flex flex-col items-center justify-center text-center">
                    <Users className="w-4 h-4 mb-1 text-primary" />
                    <span className="text-xs text-muted-foreground">New People</span>
                    <span className="font-semibold text-lg">0</span>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg flex flex-col items-center justify-center text-center">
                    <TrendingUp className="w-4 h-4 mb-1 text-green-500" />
                    <span className="text-xs text-muted-foreground">Streak</span>
                    <span className="font-semibold text-lg">3w</span>
                </div>
            </div>
        </div>
    );
}
