import React, { useState, useEffect } from "react";
import { Container, Box, Typography, AppBar, Toolbar, Stack, Button, Avatar, IconButton } from "@mui/material";
import KeyboardVoiceIcon from "@mui/icons-material/KeyboardVoice";
import LogoutIcon from "@mui/icons-material/Logout";
import Auth from "./components/Auth";
import ResumeUpload from "./components/ResumeUpload";
import InterviewRoom from "./components/InterviewRoom";
import Scorecard from "./components/Scorecard";

function App() {
    const [user, setUser] = useState(null);
    const [step, setStep] = useState("upload"); // 'upload' | 'interview' | 'scorecard'
    const [userProfile, setUserProfile] = useState(null);
    const [session, setSession] = useState(null);

    // Check if user is already logged in on mount
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const handleLoginSuccess = (userData) => {
        setUser(userData);
        setStep("upload");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setUserProfile(null);
        setSession(null);
        setStep("upload");
    };

    const handleProfileCreated = (profile) => {
        setUserProfile(profile);
        setStep("interview");
    };

    const handleInterviewCompleted = (sessionResult) => {
        setSession(sessionResult);
        setStep("scorecard");
    };

    const handleReset = () => {
        if (user) {
            setStep("upload");
            setUserProfile(null);
            setSession(null);
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
            {/* Premium Header Bar */}
            <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(17, 24, 39, 0.5)", backdropFilter: "blur(5px)" }}>
                <Container maxWidth="lg">
                    <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
                        {/* Title Logo */}
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ cursor: "pointer" }} onClick={handleReset}>
                            <KeyboardVoiceIcon color="primary" sx={{ fontSize: 28 }} />
                            <Typography 
                                variant="h6" 
                                component="div" 
                                sx={{ 
                                    fontWeight: "bold",
                                    letterSpacing: "0.5px",
                                    background: "linear-gradient(90deg, #6366F1 0%, #10B981 100%)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent"
                                }}
                            >
                                ShopSphere AI Interviewer
                            </Typography>
                        </Stack>

                        {/* User Profile & Logout section (only if logged in) */}
                        {user && (
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: "0.9rem", fontWeight: "bold" }}>
                                        {user.username ? user.username[0].toUpperCase() : "U"}
                                    </Avatar>
                                    <Typography variant="body2" color="textPrimary" sx={{ display: { xs: "none", sm: "block" }, fontWeight: 500 }}>
                                        {user.username}
                                    </Typography>
                                </Stack>
                                <IconButton onClick={handleLogout} color="error" size="small" title="Sign Out">
                                    <LogoutIcon fontSize="small" />
                                </IconButton>
                            </Stack>
                        )}
                    </Toolbar>
                </Container>
            </AppBar>

            {/* Main Application Container */}
            <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                {!user ? (
                    <Auth onLoginSuccess={handleLoginSuccess} />
                ) : (
                    <>
                        {step === "upload" && (
                            <ResumeUpload onProfileCreated={handleProfileCreated} />
                        )}
                        {step === "interview" && (
                            <InterviewRoom 
                                userProfile={userProfile} 
                                onInterviewCompleted={handleInterviewCompleted} 
                            />
                        )}
                        {step === "scorecard" && (
                            <Scorecard 
                                session={session} 
                                onReset={handleReset} 
                            />
                        )}
                    </>
                )}
            </Container>
        </Box>
    );
}

export default App;
