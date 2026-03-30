const { GoogleGenerativeAI } = require("@google/generative-ai");
const bookSchema = require("../models/book");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "YOUR_GEMINI_API_KEY");

const entcFallbacks = {
    "data structures": "I suggest checking out 'Data Structures using C and C++' by Yedidyah Langsam or 'CLRS' for deep learning.",
    "vlsi": "For VLSI design, 'CMOS VLSI Design' by Neil Weste and David Harris is highly recommended.",
    "dsp": "For Digital Signal Processing, 'Discrete-Time Signal Processing' by Alan V. Oppenheim is a classic choice.",
    "signals": "I recommend 'Signals and Systems' by Alan V. Oppenheim for a solid foundation.",
    "electronics": "You can start with 'Millman's Integrated Electronics' by Jacob Millman.",
    "communication": "Check out 'Electronic Communication Systems' by George Kennedy.",
    "embedded": "For Embedded Systems, 'Embedded/Real time systems Black Book' is a great resource."
};

exports.chat = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ msg: "Message is required" });
        }

        console.log("Chatbot message received:", message);

        // Fetch some context from the database to help the AI
        let context = "";
        try {
            const books = await bookSchema.find().limit(30).select("bookName Title author Author Subject Genre");
            context = books.map(b => `${b.bookName || b.Title} by ${b.author || b.Author} (Subject: ${b.Subject || b.Genre})`).join(", ");
        } catch (dbErr) {
            console.warn("DB Context Fetch Error:", dbErr.message);
        }

        try {
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const prompt = `You are an ENTC Smart Library Assistant. Help students with: 
            - Book suggestions (Data Structures, VLSI, DSP, etc.) 
            - Answer library-related queries 
            - Recommend study resources
            
            Current Library Rules: 7 days free borrowing, then ₹1/day fine.
            Some available books for reference: ${context}.
            
            User Query: "${message}"`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            if (!text) throw new Error("Empty AI response");

            return res.status(200).json({ reply: text });
        } catch (aiErr) {
            console.error("Gemini API Error:", aiErr.message);
            
            // Apply ENTC Fallbacks
            const lowerMsg = message.toLowerCase();
            let fallbackReply = "I'm having trouble connecting to my AI brain right now. ";
            
            for (const [key, value] of Object.entries(entcFallbacks)) {
                if (lowerMsg.includes(key)) {
                    fallbackReply += value;
                    return res.status(200).json({ reply: fallbackReply });
                }
            }
            
            return res.status(200).json({ 
                reply: "I'm currently offline, but for ENTC queries, I recommend checking our subject-specific sections for VLSI, DSP, or Data Structures." 
            });
        }
    } catch (error) {
        console.error("General Chatbot Error:", error);
        return res.status(500).json({ msg: "Something went wrong with the chatbot" });
    }
};
