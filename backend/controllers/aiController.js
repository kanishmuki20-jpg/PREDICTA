
import ai from "../config/gemini.js";

export const askAI = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a question"
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: question.trim()
        });

        return res.status(200).json({
            success: true,
            answer: response.text || "No response received"
        });

    } catch (error) {
        console.error("AI Chat Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate AI response. Please try again."
        });
    }
};
