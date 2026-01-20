import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { Link, Outlet, NavLink, useOutletContext, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import { formatDistanceToNow, parseISO } from 'date-fns';

export function ContactsLayout() {
    const [searchQuery, setSearchQuery] = useState('');
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);

    const { openModal } = useOutletContext();
    const location = useLocation();
    const isRoot = location.pathname === '/contacts' || location.pathname === '/contacts/';

    useEffect(() => {
        async function fetchContacts() {
            if (!supabase) return;
            const { data, error } = await supabase
                .from('contacts')
                .select('*')
                .order('name');

            if (error) console.error('Error fetching contacts:', error);
            else setContacts(data || []);
            setLoading(false);
        }

        fetchContacts();

        // Setup Realtime Subscription for new contacts
        if (supabase) {
            const channel = supabase
                .channel('contacts_list')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'contacts' }, (payload) => {
                    fetchContacts(); // Simply re-fetch for simplicity
                })
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, []);

    const filteredContacts = contacts.filter(c => {
        if (!searchQuery) return true;
        const lowerQuery = searchQuery.toLowerCase();
        return (
            c.name.toLowerCase().includes(lowerQuery) ||
            c.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    });

    return (
        <div className="flex h-[calc(100vh-100px)] overflow-hidden rounded-lg border border-border bg-background shadow-sm">

            {/* Left Column: Contact List */}
            <aside className={cn(
                "w-full md:w-80 border-r border-border bg-muted/10 flex flex-col transition-all",
                !isRoot && "hidden md:flex"
            )}>
                <div className="p-4 border-b border-border space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold">Directory</h2>
                        <button
                            onClick={() => openModal('add-contact')}
                            className="p-1.5 hover:bg-background rounded-md transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-9 pr-3 py-1.5 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
                    ) : filteredContacts.length === 0 ? (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            {searchQuery ? "No matches." : "No contacts found."}
                        </div>
                    ) : (
                        <div className="divide-y divide-border/50">
                            {filteredContacts.map(contact => (
                                <NavLink
                                    key={contact.id}
                                    to={`/contacts/${contact.id}`}
                                    className={({ isActive }) => cn(
                                        "block p-3 hover:bg-background/80 transition-colors",
                                        isActive ? "bg-background border-l-2 border-primary" : "border-l-2 border-transparent"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium uppercase shrink-0">
                                            {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-sm font-medium truncate">{contact.name}</h3>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {contact.lastContactedAt
                                                    ? formatDistanceToNow(parseISO(contact.lastContactedAt), { addSuffix: true })
                                                    : 'Never met'}
                                            </p>
                                        </div>
                                    </div>
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>
            </aside>

            <main className={cn(
                "flex-1 overflow-y-auto bg-card",
                isRoot && "hidden md:block"
            )}>
                <Outlet context={{ openModal }} />
            </main>

        </div>
    );
}
