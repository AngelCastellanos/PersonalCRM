import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatDistanceToNow, parseISO } from 'date-fns';

export function KeepInTouch() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMissedConnections() {
            if (!supabase) return;

            // Logic: Get contacts where last_contacted_at is null or > 30 days ago
            // Supabase filter: or(last_contacted_at.is.null, last_contacted_at.lt.30daysAgo)
            const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

            const { data, error } = await supabase
                .from('contacts')
                .select('*')
                .or(`last_contacted_at.is.null,last_contacted_at.lt.${thirtyDaysAgo}`)
                .limit(6);

            if (!error) {
                setContacts(data || []);
            }
            setLoading(false);
        }
        fetchMissedConnections();
    }, []);

    if (loading) return <div>Loading suggestions...</div>;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Keep in Touch</h2>
            </div>

            {contacts.length === 0 ? (
                <div className="p-8 border border-border border-dashed rounded-lg text-center text-muted-foreground text-sm">
                    All caught up! You're a networking machine.
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {contacts.map((contact) => (
                        <Link key={contact.id} to={`/contacts/${contact.id}`} className="block">
                            <div className="p-4 rounded-lg border border-border bg-card hover:shadow-sm transition-shadow cursor-pointer group h-full">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium uppercase">
                                        {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </div>
                                    {contact.tags && contact.tags[0] && (
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground truncate max-w-[80px]">
                                            {contact.tags[0]}
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-medium text-sm group-hover:text-primary transition-colors">{contact.name}</h3>
                                <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                                    <Clock className="w-3 h-3" />
                                    <span>
                                        {contact.last_contacted_at
                                            ? `Seen ${formatDistanceToNow(parseISO(contact.last_contacted_at))} ago`
                                            : 'Never contacted'}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
