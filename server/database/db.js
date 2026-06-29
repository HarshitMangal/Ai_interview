import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connString = process.env.MONGO_URI || "mongodb://localhost:27017/ai-interviewer";
        const conn = await mongoose.connect(connString);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log("Database connection failed: ", error.message);
        process.exit(1);
    }
};

export default connectDB;
