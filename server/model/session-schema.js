import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userProfile: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "UserProfile",
        required: true
    },
    status: {
        type: String,
        enum: ["started", "completed"],
        default: "started"
    },
    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium"
    },
    questionCount: {
        type: Number,
        default: 5
    },
    topicFocus: {
        type: String,
        default: ""
    },
    conversation: [
        {
            question: {
                type: String,
                required: true
            },
            userAnswer: {
                type: String,
                default: ""
            },
            feedback: {
                type: String,
                default: ""
            },
            score: {
                type: Number,
                default: 0
            }
        }
    ],
    finalScorecard: {
        overallScore: {
            type: Number,
            default: 0
        },
        strengths: {
            type: [String],
            default: []
        },
        improvementAreas: {
            type: [String],
            default: []
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const InterviewSession = mongoose.model("InterviewSession", sessionSchema);

export default InterviewSession;
