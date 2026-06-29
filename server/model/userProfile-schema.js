import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    candidateName: {
        type: String,
        trim: true,
        default: "Candidate"
    },
    extractedText: {
        type: String,
        required: false, // Optional to support resume-free custom interviews
        default: ""
    },
    targetRole: {
        type: String,
        trim: true,
        default: "Software Engineer"
    },
    experienceLevel: {
        type: String,
        trim: true,
        default: "Junior"
    },
    skills: {
        type: [String],
        default: []
    },
    topicFocus: {
        type: String,
        trim: true,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const UserProfile = mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;
