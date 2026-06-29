import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import router from "./routes/route.js";

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware setups
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Central Routing Mount
app.use("/api", router);

// Default status test route
app.get("/", (req, res) => {
    res.status(200).send("AI Interviewer Server is Running Successfully! 🚀");
});

// Start Database connection and then launch the Web Server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running successfully on PORT ${PORT} ⚙️`);
    });
});
