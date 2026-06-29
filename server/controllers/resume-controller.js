import pdfParse from "pdf-parse";
import { GoogleGenerativeAI } from "@google/generative-ai";
import UserProfile from "../model/userProfile-schema.js";

// Helper function to extract structured data from resume using Gemini
const extractResumeDetails = async (resumeText) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.log("Warning: GEMINI_API_KEY not found in .env. Using fallback parsing.");
            return null;
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        You are an expert recruitment ATS system. Analyze the following resume text and extract:
        1. Candidate's Name (or "Candidate" if not found)
        2. Suited/Target Job Role (e.g., "MERN Stack Developer", "Python Engineer", "Product Manager")
        3. Experience Level (Choose one: "Fresher", "Junior", "Senior")
        4. Key technical skills (as a simple flat list of strings)

        Return ONLY a clean JSON object containing these keys: "candidateName", "targetRole", "experienceLevel", "skills".
        Do not write any markdown blocks (like \`\`\`json), explanations, or extra characters. Output only the raw JSON.

        Resume Text:
        ${resumeText}
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();
        
        // Clean markdown block wrappers if model generated them
        const cleanJSON = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanJSON);
    } catch (error) {
        console.error("Gemini Resume Parsing Error:", error.message);
        return null;
    }
};

export const uploadResume = async (req, res) => {
    try {
        const { targetRole, experienceLevel, topicFocus } = req.body;
        const userId = req.user.id; // From JWT authentication middleware

        let profileData = {
            user: userId,
            candidateName: "Candidate",
            extractedText: "",
            targetRole: targetRole || "Software Engineer",
            experienceLevel: experienceLevel || "Junior",
            skills: [],
            topicFocus: topicFocus || ""
        };

        if (req.file) {
            console.log("Parsing PDF file...");
            const parsedPDF = await pdfParse(req.file.buffer);
            const resumeText = parsedPDF.text;

            console.log("Extracting structured info from resume text...");
            const details = await extractResumeDetails(resumeText);

            profileData.candidateName = details?.candidateName || "Candidate";
            profileData.extractedText = resumeText;
            profileData.targetRole = targetRole || details?.targetRole || "Software Engineer";
            profileData.experienceLevel = experienceLevel || details?.experienceLevel || "Junior";
            profileData.skills = details?.skills || [];
        } else {
            console.log("No resume file uploaded. Initializing custom focus profile.");
            // Parse some skills from the custom topic if possible
            if (topicFocus) {
                profileData.skills = [topicFocus];
            }
        }

        const newUserProfile = new UserProfile(profileData);
        await newUserProfile.save();

        return res.status(200).json({
            message: "Profile initialized successfully!",
            data: newUserProfile
        });
    } catch (error) {
        console.error("Resume Upload Controller Error:", error);
        return res.status(500).json({
            message: "Error initializing profile",
            error: error.message
        });
    }
};
