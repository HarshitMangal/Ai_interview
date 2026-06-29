import { GoogleGenerativeAI } from "@google/generative-ai";
import UserProfile from "../model/userProfile-schema.js";
import InterviewSession from "../model/session-schema.js";

// Helper function to get Gemini client model
const getGeminiModel = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is missing in .env file");
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
};

// Start a new interview session and generate the first question based on topic, difficulty, and profile
export const startInterview = async (req, res) => {
    try {
        const { userProfileId, difficulty, questionCount } = req.body;
        const userId = req.user.id; // From JWT authentication middleware

        if (!userProfileId) {
            return res.status(400).json({ message: "UserProfile ID is required" });
        }

        const profile = await UserProfile.findById(userProfileId);
        if (!profile) {
            return res.status(404).json({ message: "UserProfile not found" });
        }

        // Validate or fallback options
        const qCount = parseInt(questionCount) || 5;
        const diffLevel = difficulty || "Medium";
        const topic = profile.topicFocus || "General technical concepts";

        console.log(`Starting ${diffLevel} difficulty interview (${qCount} Qs) on topic "${topic}" for: ${profile.candidateName}`);

        const model = getGeminiModel();
        const prompt = `
        You are an expert technical interviewer conducting a professional voice-based interview.
        Candidate details:
        - Target Role: ${profile.targetRole}
        - Experience Level: ${profile.experienceLevel}
        - Skills: ${profile.skills.join(", ") || "General engineering"}
        
        Specific Session Settings:
        - Topic Focus: ${topic}
        - Difficulty Level: ${diffLevel}

        Based on these parameters, ask the FIRST short, clear technical question.
        Guidelines:
        1. Ask a question specifically targeted to the Topic Focus (${topic}).
        2. Calibrate the complexity of the question to the ${diffLevel} difficulty level for a ${profile.experienceLevel} candidate.
        3. Keep the question concise and straightforward (under 30 words) so it can be easily converted to speech.
        4. Ask the question directly. Do not include introductory text (like "Here is your first question", "Hello").
        `;

        const result = await model.generateContent(prompt);
        const firstQuestion = result.response.text().trim();

        // Create new interview session in DB
        const session = new InterviewSession({
            user: userId,
            userProfile: userProfileId,
            status: "started",
            difficulty: diffLevel,
            questionCount: qCount,
            topicFocus: topic,
            conversation: [
                {
                    question: firstQuestion,
                    userAnswer: "",
                    feedback: "",
                    score: 0
                }
            ]
        });

        await session.save();

        return res.status(200).json({
            message: "Interview session started successfully",
            sessionId: session._id,
            firstQuestion: firstQuestion,
            questionCount: qCount
        });

    } catch (error) {
        console.error("Start Interview Error:", error);
        return res.status(500).json({
            message: "Failed to start interview",
            error: error.message
        });
    }
};

// Process user's answer, score it, and decide whether to ask next question or complete session
export const submitAnswer = async (req, res) => {
    try {
        const { sessionId, userAnswer } = req.body;
        if (!sessionId) {
            return res.status(400).json({ message: "Session ID is required" });
        }

        const session = await InterviewSession.findById(sessionId).populate("userProfile");
        if (!session) {
            return res.status(404).json({ message: "Interview session not found" });
        }

        if (session.status === "completed") {
            return res.status(400).json({ message: "Interview has already been completed" });
        }

        const currentTurnIndex = session.conversation.length - 1;
        const currentQuestion = session.conversation[currentTurnIndex].question;

        // Record userAnswer
        session.conversation[currentTurnIndex].userAnswer = userAnswer || "No answer provided";

        const profile = session.userProfile;
        const questionNumber = session.conversation.length;
        const totalQuestions = session.questionCount;
        const diffLevel = session.difficulty;
        const topic = session.topicFocus;

        const model = getGeminiModel();
        
        let prompt = "";
        if (questionNumber < totalQuestions) {
            // We have more questions to ask
            prompt = `
            You are conducting a voice-based technical interview.
            Candidate Profile:
            - Role: ${profile.targetRole}
            - Experience: ${profile.experienceLevel}
            - Topic Focus: ${topic}
            - Difficulty Level: ${diffLevel}

            Interview State:
            - Question Asked: "${currentQuestion}"
            - Candidate's Answer: "${userAnswer}"

            Evaluate the candidate's answer based on the ${diffLevel} difficulty standard. Then generate the next question. This is question ${questionNumber} out of ${totalQuestions}.
            Ensure the next question continues to focus on the Topic Focus: "${topic}".
            
            Return ONLY a clean JSON object with this exact structure:
            {
                "feedback": "Short evaluation of the answer (under 40 words)",
                "score": 8, // integer score from 1 to 10
                "nextQuestion": "The next concise technical question to ask (under 30 words)",
                "isFinished": false
            }
            Do not include any markdown block formatting or explanations. Output only raw JSON.
            `;
        } else {
            // This was the final question, trigger scorecard generation
            prompt = `
            You are conducting a voice-based technical interview.
            Candidate Profile:
            - Role: ${profile.targetRole}
            - Experience: ${profile.experienceLevel}
            - Topic Focus: ${topic}
            - Difficulty Level: ${diffLevel}

            Interview State:
            - Final Question Asked: "${currentQuestion}"
            - Candidate's Answer: "${userAnswer}"

            Evaluate this final answer. The interview is now complete. Generate the overall scorecard across all responses.
            
            Return ONLY a clean JSON object with this exact structure:
            {
                "feedback": "Short final answer feedback (under 40 words)",
                "score": 7, // integer score from 1 to 10
                "overallScore": 8, // overall average score out of 10
                "strengths": ["strength 1", "strength 2"], // maximum 3 strengths
                "improvementAreas": ["improvement 1", "improvement 2"], // maximum 3 improvement areas
                "isFinished": true
            }
            Do not include any markdown block formatting or explanations. Output only raw JSON.
            `;
        }

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();
        const cleanJSON = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        
        const evaluation = JSON.parse(cleanJSON);

        // Update the current turn with feedback and score
        session.conversation[currentTurnIndex].feedback = evaluation.feedback;
        session.conversation[currentTurnIndex].score = evaluation.score;

        if (evaluation.isFinished) {
            // Complete the interview session and save final scorecard
            session.status = "completed";
            session.finalScorecard = {
                overallScore: evaluation.overallScore,
                strengths: evaluation.strengths,
                improvementAreas: evaluation.improvementAreas
            };
        } else {
            // Push the next question generated by AI for the next turn
            session.conversation.push({
                question: evaluation.nextQuestion,
                userAnswer: "",
                feedback: "",
                score: 0
            });
        }

        await session.save();

        return res.status(200).json({
            message: evaluation.isFinished ? "Interview completed successfully" : "Answer submitted successfully",
            session: session,
            isFinished: evaluation.isFinished,
            feedback: evaluation.feedback,
            nextQuestion: evaluation.nextQuestion || null
        });

    } catch (error) {
        console.error("Submit Answer Error:", error);
        return res.status(500).json({
            message: "Failed to submit answer and evaluate",
            error: error.message
        });
    }
};

// Fetch specific session details (make sure it belongs to the logged-in user)
export const getSessionDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const session = await InterviewSession.findOne({ _id: id, user: userId }).populate("userProfile");
        if (!session) {
            return res.status(404).json({ message: "Session not found or access denied" });
        }
        return res.status(200).json(session);
    } catch (error) {
        console.error("Get Session Details Error:", error);
        return res.status(500).json({
            message: "Failed to fetch session details",
            error: error.message
        });
    }
};
