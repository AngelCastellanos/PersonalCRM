import React from 'react';
import { User, Sparkles } from 'lucide-react';

export function ContactsWelcome() {
    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center p-8 border border-dashed border-border rounded-xl bg-muted/10 animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-sm mb-6">
                <User className="w-8 h-8 text-muted-foreground" />
            </div>

            <h2 className="text-xl font-semibold mb-2">Select a Contact</h2>
            <p className="text-muted-foreground max-w-sm mb-8">
                Choose a person from the list to view their profile, history, and AI insights.
            </p>

            <div className="bg-card p-4 rounded-lg border border-border max-w-sm w-full shadow-sm text-left">
                <div className="flex items-center gap-2 mb-2 text-indigo-600">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-medium">Daily Tip</span>
                </div>
                <p className="text-sm text-muted-foreground">
                    Consistency beats intensity. Sending one "thinking of you" message today is better than a long email next month.
                </p>
            </div>
        </div>
    );
}
