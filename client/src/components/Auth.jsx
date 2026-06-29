import React, { useState } from "react";
import axios from "axios";
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    TextField, 
    Button, 
    Tabs, 
    Tab, 
    Alert,
    CircularProgress
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";

const Auth = ({ onLoginSuccess }) => {
    const [tab, setTab] = useState(0); // 0 = Login, 1 = Signup
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleTabChange = (event, newValue) => {
        setTab(newValue);
        setError("");
        setSuccessMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMessage("");

        if (!username || !password || (tab === 1 && !email)) {
            setError("Please fill all required fields.");
            return;
        }

        setLoading(true);

        try {
            const url = tab === 0 
                ? "http://localhost:8000/api/auth/login" 
                : "http://localhost:8000/api/auth/signup";
            
            const payload = tab === 0 
                ? { username, password } 
                : { username, email, password };

            const response = await axios.post(url, payload);

            if (response.data && response.data.user) {
                const userData = response.data.user;
                // Store JWT token in local storage
                localStorage.setItem("token", userData.token);
                localStorage.setItem("user", JSON.stringify(userData));
                
                setSuccessMessage(tab === 0 ? "Login successful!" : "Account created successfully!");
                setTimeout(() => {
                    onLoginSuccess(userData);
                }, 1000);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Authentication failed. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 450, mx: "auto", mt: 8, p: 2 }}>
            <Card sx={{ background: "rgba(17, 24, 39, 0.95)", border: "1px solid rgba(99, 102, 241, 0.15)" }}>
                <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
                        <Box 
                            sx={{ 
                                p: 1.5, 
                                borderRadius: "50%", 
                                bgcolor: "primary.main", 
                                color: "white",
                                mb: 1,
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center"
                            }}
                        >
                            {tab === 0 ? <LockOutlinedIcon /> : <PersonAddOutlinedIcon />}
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                            {tab === 0 ? "Sign In" : "Create Account"}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                            Access the AI Mock Interview Panel
                        </Typography>
                    </Box>

                    {/* Login/Signup Selector Tabs */}
                    <Tabs 
                        value={tab} 
                        onChange={handleTabChange} 
                        variant="fullWidth" 
                        sx={{ mb: 3, borderBottom: "1px solid rgba(255,255,255,0.08)" }}
                    >
                        <Tab label="Login" />
                        <Tab label="Register" />
                    </Tabs>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}

                    <form onSubmit={handleSubmit}>
                        {/* Username */}
                        <TextField
                            label="Username or Email"
                            variant="outlined"
                            fullWidth
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            sx={{ mb: 2 }}
                            required
                        />

                        {/* Email (only on Register tab) */}
                        {tab === 1 && (
                            <TextField
                                label="Email Address"
                                type="email"
                                variant="outlined"
                                fullWidth
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                sx={{ mb: 2 }}
                                required
                            />
                        )}

                        {/* Password */}
                        <TextField
                            label="Password"
                            type="password"
                            variant="outlined"
                            fullWidth
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            sx={{ mb: 3 }}
                            required
                        />

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            size="large"
                            disabled={loading}
                            startIcon={loading && <CircularProgress size={20} />}
                        >
                            {loading ? "Authenticating..." : tab === 0 ? "Login" : "Sign Up"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default Auth;
