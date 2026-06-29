import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "ai_interviewer_jwt_secret_key_2026";

export const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];
        const token = authHeader && authHeader.split(" ")[1]; // Format: Bearer <token>

        if (!token) {
            return res.status(401).json({ message: "Access denied. Token missing." });
        }

        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: "Invalid or expired token." });
            }
            req.user = decoded; // Contains id and username
            next();
        });
    } catch (error) {
        console.error("Auth middleware error:", error);
        return res.status(500).json({ message: "Internal Server Error in authentication" });
    }
};
