import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function AddContactModal({ isOpen, onClose }) {
    const [formData, setFormData] = useState({
        name: '',
        tags: '',
        notes: ''
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!supabase) throw new Error("Supabase client not initialized");

            const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);

            const { error } = await supabase.from('contacts').insert({
                name: formData.name,
                tags: tagsArray,
                notes: formData.notes,
                created_at: new Date().toISOString()
            });

            if (error) throw error;

            // Reset and close
            setFormData({ name: '', tags: '', notes: '' });
            onClose();
        } catch (error) {
            console.error("Error adding contact:", error);
            alert("Failed to add contact: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md bg-background rounded-lg shadow-lg border border-border p-6 relative animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                >
                    <X className="w-4 h-4" />
                </button>

                <h2 className="text-lg font-semibold mb-4">Add New Contact</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Alex Rivera"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring"
                            value={formData.tags}
                            onChange={e => setFormData({ ...formData, tags: e.target.value })}
                            placeholder="e.g. Work, Gym, College"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Notes / Context</label>
                        <textarea
                            className="w-full px-3 py-2 rounded-md border border-input bg-transparent focus:outline-none focus:ring-1 focus:ring-ring min-h-[80px]"
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="How you met, important details..."
                        />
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
                            {loading ? 'Saving...' : 'Save Contact'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
