import React, { useEffect, useState } from 'react';
import { Coffee, Phone, MessageSquare, Calendar, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatDistanceToNow, parseISO } from 'date-fns';

const icons = {
    coffee: Coffee,
    call: Phone,
    message: MessageSquare,
    event: Calendar,
    meal: User
};

export function RecentActivity() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchActivity() {
            if (!supabase) return;

            // Fetch interactions and join with contacts
            const { data, error } = await supabase
                .from('interactions')
                .select(`
                *,
                contacts ( name )
            `)
                .order('date', { ascending: false })
                .limit(5);

            if (!error && data) {
                // Flatten generic result for easier usage
                const formatted = data.map(i => ({
                    ...i,
                    contactName: i.contacts ? i.contacts.name : 'Unknown'
                }));
                setActivities(formatted);
            }
            setLoading(false);
        }
        fetchActivity();
    }, []);

    if (loading) return <div>Loading activity...</div>;

    return (
        <div className="space-y-4 h-full">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Activity</h2>
            <div className="border border-border rounded-lg bg-card overflow-hidden">
                {activities.length === 0 ? (
                    <div className="p-4 text-center text-xs text-muted-foreground">No recent activity. Log something!</div>
                ) : (
                    <ul className="divide-y divide-border">
                        {activities.map((activity) => {
                            const Icon = icons[activity.type] || MessageSquare;
                            return (
                                <li key={activity.id} className="p-3 hover:bg-muted/30 transition-colors">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-md bg-secondary text-secondary-foreground">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <Link to={`/contacts/${activity.contact_id}`} className="text-sm font-medium truncate hover:text-primary hover:underline transition-colors block">
                                                    {activity.contactName}
                                                </Link>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDistanceToNow(parseISO(activity.date), { addSuffix: true })}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{activity.notes}</p>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
