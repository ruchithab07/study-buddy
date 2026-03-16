import fs from 'fs';
import pdf from 'pdf-parse-fork';
import axios from 'axios';
import StudySession from '../models/StudySession.js';

// Consider moving this to your .env file as GEMINI_API_KEY
const API_KEY = "AIzaSyDvGcVOFlhW-bVav0kG6xjneUcaV7WItkc";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

/**
 * HELPER: Extracts text from PDF and prepares it for Gemini
 */
const extractPDFText = async (filePath) => {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(dataBuffer);
    return (pdfData.text || "").replace(/\s+/g, ' ').substring(0, 15000);
};

/**
 * 1. MAIN UPLOAD: Generates Summary + Quiz
 */
export const uploadAndAnalyzePDF = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No PDF file uploaded." });

        const extractedText = await extractPDFText(req.file.path);

        if (!extractedText.trim()) {
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
            return res.status(400).json({ error: "PDF has no readable text." });
        }

        const payload = {
            contents: [{
                parts: [{
                    text: `Analyze these notes: ${extractedText}. 
                    
                    STRICT OUTPUT STRUCTURE:
                    1. SUMMARY SECTION:
                    - Use '##' for the Main Title.
                    - Use '###' for Sub-topics.
                    - Use '•' for bullet points.
                    - Bold (**keyword**) all technical terms.
                    - Include a section called "💡 KEY TAKEAWAYS" at the end.

                    2. SEPARATOR:
                    - Type exactly '|||' after the summary.

                    3. QUIZ SECTION:
                    - Provide 5 unique MCQs.
                    - FORMAT:
                        Q: [Question]
                        A) [Option A]
                        B) [Option B]
                        C) [Option C]
                        D) [Option D]
                        ANSWER: [Letter]`
                }]
            }]
        };

        const response = await axios.post(GEMINI_URL, payload);
        const resultText = response.data.candidates[0].content.parts[0].text;

        const newSession = new StudySession({
            userId: req.user.id,
            fileName: req.file.originalname,
            summary: resultText
        });
        await newSession.save();

        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        
        res.json({ 
            analysis: resultText, 
            id: newSession._id, 
            fileName: newSession.fileName 
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        console.error("Gemini Error:", error.response?.data || error.message);
        res.status(500).json({ error: "Analysis failed." });
    }
};

/**
 * 2. PYQ PREDICTOR: Specialized Analysis for Exams
 */
export const predictPYQ = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No PDF file uploaded." });

        const extractedText = await extractPDFText(req.file.path);

        const payload = {
            contents: [{
                parts: [{
                    text: `Analyze these Previous Year Questions: ${extractedText}. 
                    1. Identify the 5 most frequently repeated topics.
                    2. Predict 3 questions likely to appear in the next exam.
                    3. Format the output with clear headings using Markdown (## and ###).
                    4. Use '|||' then provide a 3-question practice quiz at the end.`
                }]
            }]
        };

        const response = await axios.post(GEMINI_URL, payload);
        const resultText = response.data.candidates[0].content.parts[0].text;

        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.json({ prediction: resultText });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: "Prediction failed." });
    }
};

/**
 * 3. REGENERATE: Get new questions for existing summary
 */
export const regenerateQuestions = async (req, res) => {
    try {
        const { summary } = req.body;
        const randomSeed = Math.floor(Math.random() * 10000);

        const payload = {
            contents: [{
                parts: [{
                    text: `Based on this summary: ${summary}. Seed: ${randomSeed}.
                    Generate 5 NEW unique MCQs. 
                    FORMAT:
                    Q: [Question]
                    A) [Option]
                    B) [Option]
                    C) [Option]
                    D) [Option]
                    ANSWER: [Letter]`
                }]
            }]
        };

        const response = await axios.post(GEMINI_URL, payload);
        res.json({ newQuiz: response.data.candidates[0].content.parts[0].text });
    } catch (error) {
        res.status(500).json({ error: "Regeneration failed." });
    }
};

/**
 * 4. SMARTIE CHAT: Interactive Tutor
 */
export const chatWithPDF = async (req, res) => {
    try {
        const { message, summary } = req.body;

        const prompt = {
            contents: [{
                parts: [{
                    text: `You are "Smartie," a witty peer tutor. 
                    Context: "${summary}"
                    Rules: 
                    - Max 2 sentences per paragraph.
                    - Use bullet points.
                    - Bold technical terms.
                    Student: "${message}"`
                }]
            }]
        };

        const response = await axios.post(GEMINI_URL, prompt);
        res.json({ reply: response.data.candidates[0].content.parts[0].text });
    } catch (error) {
        res.status(500).json({ error: "Chat failed." });
    }
};

/**
 * 5. UTILS: History and Testing
 */
export const getHistory = async (req, res) => {
    try {
        const history = await StudySession.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const testAI = async (req, res) => res.send("Smartie AI Engine Active. 🚀");