import React, { useEffect, useState } from 'react';
import { useParams, Link, useOutletContext } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Calendar, MessageSquare, Phone, User, Edit2, Plus, Sparkles, Briefcase, Coffee } from 'lucide-react';
import { formatDistanceToNow, parseISO, format } from 'date-fns';

const icons = {
    coffee: Coffee,
    call: Phone,
    message: MessageSquare,
    event: Calendar,
    meal: User
};

export function ContactProfile() {
    const { contactId } = useParams();
    const id = Number(contactId);
    const { openModal } = useOutletContext();

    const [contact, setContact] = useState(null);
    const [interactions, setInteractions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [aiInsights, setAiInsights] = useState(null);
    const [loadingInsights, setLoadingInsights] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            if (!supabase) return;

            // Fetch contact
            const { data: contactData } = await supabase
                .from('contacts')
                .select('*')
                .eq('id', id)
                .single();

            // Fetch interactions
            const { data: interactionData } = await supabase
                .from('interactions')
                .select('*')
                .eq('contact_id', id)
                .order('date', { ascending: false }); // Newest first

            setContact(contactData);
            setInteractions(interactionData || []);
            setLoading(false);

            // AI Generation Trigger
            if (contactData && interactionData) {
                setLoadingInsights(true);
                const recent = interactionData.slice(0, 3);
                import('../lib/ai').then(({ generateConversationStarters }) => {
                    generateConversationStarters(contactData, recent).then(suggestions => {
                        setAiInsights(suggestions);
                        setLoadingInsights(false);
                    });
                });
            }
        }
        fetchData();
    }, [id]);

    if (loading) return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>;
    if (!contact) return <div className="p-8 text-center text-muted-foreground">Contact not found.</div>;

    // Use AI insights if available, otherwise heuristic fallback
    const insights = aiInsights || [
        "Ask about any recent life updates or changes.",
        "Check in on their work or personal projects.",
        "Suggest a quick catch-up call if it's been a while."
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12 p-6">
            {/* Header Card */}
            <div className="p-6 rounded-xl border border-border bg-card shadow-sm">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-2xl font-semibold text-indigo-700 uppercase shadow-inner">
                            {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{contact.name}</h1>
                            <div className="flex items-center gap-2 mt-2 text-muted-foreground text-sm">
                                <Briefcase className="w-4 h-4" />
                                <span>Work/Company (Placeholder)</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-secondary transition-colors">
                            <Edit2 className="w-4 h-4" />
                            Quick Edit
                        </button>
                        <button
                            onClick={() => openModal('log-interaction', { contactId: id })}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                        >
                            <Plus className="w-4 h-4" />
                            Log Interaction
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Sidebar */}
                <div className="space-y-6">

                    {/* Personal Facts Card */}
                    <div className="p-5 rounded-xl border border-border bg-card">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <User className="w-4 h-4" /> Personal Facts
                        </h3>
                        <div className="space-y-4 text-sm">
                            <div>
                                <span className="text-muted-foreground block mb-1">Tags</span>
                                <div className="flex flex-wrap gap-2">
                                    {contact.tags?.map(tag => (
                                        <span key={tag} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs font-medium">
                                            {tag}
                                        </span>
                                    )) || "No tags"}
                                </div>
                            </div>
                            <div>
                                <span className="text-muted-foreground block mb-1">Social Context / Notes</span>
                                <p className="whitespace-pre-wrap">{contact.notes || "No notes."}</p>
                            </div>
                            <div>
                                <span className="text-muted-foreground block mb-1">Birthday</span>
                                <p>Not set</p>
                            </div>
                        </div>
                    </div>

                    {/* Smart Insights Card */}
                    <div className="p-5 rounded-xl border border-indigo-100 bg-indigo-50/50">
                        <h3 className="font-semibold mb-4 flex items-center gap-2 text-indigo-800">
                            <Sparkles className="w-4 h-4" /> Smart Insights
                        </h3>
                        {loadingInsights ? (
                            <div className="text-sm text-indigo-900/60 animate-pulse">Consulting the oracle...</div>
                        ) : (
                            <ul className="space-y-3">
                                {insights.map((insight, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-indigo-900/80">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                                        <span>{insight}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Right Content: Timeline */}
                <div className="lg:col-span-2">
                    <h3 className="font-semibold mb-4 text-lg">Interaction Timeline</h3>

                    {!interactions || interactions.length === 0 ? (
                        <div className="p-12 border border-dashed border-border rounded-xl text-center bg-muted/20">
                            <div className="mx-auto w-12 h-12 bg-background rounded-full flex items-center justify-center mb-3 text-muted-foreground">
                                <MessageSquare className="w-6 h-6" />
                            </div>
                            <h3 className="font-medium">No history yet</h3>
                            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto mb-4">
                                Start keeping track of your relationship by logging your first interaction.
                            </p>
                            <button
                                onClick={() => openModal('log-interaction', { contactId: id })}
                                className="text-primary text-sm font-medium hover:underline"
                            >
                                Log an interaction now
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {interactions.map((interaction) => {
                                const Icon = icons[interaction.type] || MessageSquare;
                                return (
                                    <div key={interaction.id} className="p-4 rounded-xl border border-border bg-card flex gap-4">
                                        <div className="mt-1">
                                            <div className="p-2.5 rounded-full bg-secondary text-secondary-foreground">
                                                <Icon className="w-5 h-5" />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="font-medium capitalize">{interaction.type}</h4>
                                                <span className="text-xs text-muted-foreground">
                                                    {format(parseISO(interaction.date), 'MMM d, yyyy')}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                {interaction.notes}
                                            </p>
                                            <div className="flex gap-2">
                                                {interaction.vibe && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground uppercase tracking-wide">
                                                        {interaction.vibe}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
