import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function LogInteractionModal({ isOpen, onClose, initialData }) {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        contactId: '',
        date: new Date().toISOString().split('T')[0],
        type: 'coffee',
        notes: '',
        vibe: 'neutral'
    });

    // Fetch contacts for dropdown
    useEffect(() => {
        if (isOpen) {
            async function loadContacts() {
                const { data } = await supabase.from('contacts').select('id, name').order('name');
                setContacts(data || []);
            }
            loadContacts();

            // Reset
            setFormData(prev => ({
                ...prev,
                contactId: initialData?.contactId || '',
                date: new Date().toISOString().split('T')[0],
                notes: '',
                vibe: 'neutral'
            }));
        }
    }, [isOpen, initialData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.contactId) return;
        setLoading(true);

        try {
            // 1. Log interaction
            const { error: insertError } = await supabase.from('interactions').insert({
                contact_id: Number(formData.contactId),
                date: formData.date,
                type: formData.type,
                notes: formData.notes,
                vibe: formData.vibe,
                created_at: new Date().toISOString()
            });

            if (insertError) throw insertError;

            // 2. Update contact's last contact date
            await supabase.from('contacts').update({
                last_contacted_at: new Date(formData.date).toISOString()
            }).eq('id', Number(formData.contactId));

            onClose();
        } catch (error) {
            console.error("Failed to log interaction:", error);
            alert("Failed to log interaction");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md bg-background rounded-lg shadow-lg border border-border p-6 relative animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                >
                    <X className="w-4 h-4" />
                </button>

                <h2 className="text-lg font-semibold mb-4">Log Interaction</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Contact</label>
                        <select
                            required
                            className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring"
                            value={formData.contactId}
                            onChange={e => setFormData({ ...formData, contactId: e.target.value })}
                        >
                            <option value="">Select a person...</option>
                            {contacts.map(contact => (
                                <option key={contact.id} value={contact.id}>{contact.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Date</label>
                            <input
                                type="date"
                                required
                                className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring"
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <select
                                className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring"
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="coffee">Coffee</option>
                                <option value="call">Call</option>
                                <option value="message">Message</option>
                                <option value="event">Event</option>
                                <option value="meal">Meal</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Notes</label>
                        <textarea
                            className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring min-h-[80px]"
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="What did we talk about?"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Vibe</label>
                        <div className="flex gap-2">
                            {['bad', 'neutral', 'great'].map(v => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, vibe: v })}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${formData.vibe === v
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-transparent border-input hover:bg-secondary'
                                        }`}
                                >
                                    {v.charAt(0).toUpperCase() + v.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium hover:bg-secondary rounded-md transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Log It'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
