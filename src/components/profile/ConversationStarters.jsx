import React from 'react';
import { Sparkles } from 'lucide-react';

export function ConversationStarters({ interactions }) {
    // Simulate AI Analysis
    const getSuggestions = () => {
        const suggestions = [
            "Ask how they've been since you last met.",
            "Share an update about your own work/life.",
            "Discuss a shared interest or hobby."
        ];

        if (interactions && interactions.length > 0) {
            const lastInteraction = interactions[0];
            const lastNote = lastInteraction.notes;

            if (lastNote && lastNote.length > 10) {
                suggestions[0] = `Follow up on: "${lastNote.substring(0, 30)}..."`;
            }

            const type = lastInteraction.type;
            if (type === 'coffee') suggestions[2] = "Suggest grabbing another coffee soon.";
            if (type === 'event') suggestions[2] = "Ask if they're attending any upcoming events.";
        }

        return suggestions;
    };

    const suggestions = getSuggestions();

    return (
        <div className="p-5 rounded-lg border border-indigo-100 bg-indigo-50/50 dark:bg-indigo-950/20 dark:border-indigo-900">
            <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Next Conversation Insights</h3>
            </div>
            <ul className="space-y-2">
                {suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex gap-2 text-sm text-indigo-900/80 dark:text-indigo-200/80">
                        <span className="select-none">•</span>
                        <span>{suggestion}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
