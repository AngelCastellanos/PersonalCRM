import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

// Initialize OpenAI only if key exists
const openai = apiKey ? new OpenAI({
    apiKey: apiKey,
    dangerouslyAllowBrowser: true // Allowed for this personal client-side app
}) : null;

export const generateConversationStarters = async (contactContext, lastInteractions) => {
    if (!openai) {
        console.warn("OpenAI API Key missing");
        return [
            "Ask about their recent projects.",
            "Check in on how they're doing.",
            "Suggest a coffee catch-up soon."
        ];
    }

    try {
        const prompt = `
      Context: I use a Personal CRM to keep track of my relationships.
      Contact Name: ${contactContext.name}
      Tags: ${contactContext.tags?.join(', ') || 'None'}
      Notes: ${contactContext.notes || 'None'}
      
      Last 3 Interactions:
      ${lastInteractions.map(i => `- ${i.date} (${i.type}): ${i.notes}`).join('\n')}
      
      Task: Suggest 3 natural, friendly conversation starters or follow-up questions for my next interaction with them. 
      Tone: Casual, warm, attentive.
      Format: Return ONLY a JSON array of 3 strings. Example: ["How did X go?", "Free for coffee?"]
    `;

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7,
        });

        const content = response.choices[0].message.content;
        // Attempt to parse JSON, fallback to splitting lines if needed
        try {
            return JSON.parse(content);
        } catch (e) {
            return content.split('\n').filter(line => line.length > 5).slice(0, 3);
        }

    } catch (error) {
        console.error("AI Error:", error);
        return [
            "Ask if they have any news to share.",
            "See if they want to hang out.",
            "Follow up on your last conversation."
        ];
    }
};

export const generateWeeklySummary = async (interactions) => {
    if (!openai) return "Add your OpenAI Key to see a summary!";

    try {
        const prompt = `
            Review these interactions from my last 7 days:
            ${interactions.map(i => `- ${i.date} with ${i.contactName}: ${i.notes} (${i.type})`).join('\n')}

            Task: Write a 3-sentence summary of my social life this week. Highlight key people and general vibe.
            Format: Plain text.
        `;

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7,
        });

        return response.choices[0].message.content;

    } catch (error) {
        console.error("AI Summary Error:", error);
        return "Could not generate summary.";
    }
};
