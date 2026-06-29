import React, { useState } from "react";
import axios from "axios";
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    Button, 
    TextField, 
    MenuItem, 
    CircularProgress, 
    Alert,
    Paper,
    Grid,
    IconButton
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";

const ResumeUpload = ({ onProfileCreated }) => {
    const [file, setFile] = useState(null);
    const [targetRole, setTargetRole] = useState("React Developer");
    const [experienceLevel, setExperienceLevel] = useState("Junior");
    const [topicFocus, setTopicFocus] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");
    const [questionCount, setQuestionCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError("");
        }
    };

    const handleClearFile = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setFile(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const formData = new FormData();
        if (file) {
            formData.append("resume", file);
        }
        formData.append("targetRole", targetRole);
        formData.append("experienceLevel", experienceLevel);
        formData.append("topicFocus", topicFocus);

        try {
            const token = localStorage.getItem("token");
            
            // Upload / Create Profile
            const response = await axios.post("http://localhost:8000/api/resume/upload", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.data && response.data.data) {
                // Pass dynamic settings (difficulty, questionCount) along with profile data
                const profile = response.data.data;
                profile.difficulty = difficulty;
                profile.questionCount = questionCount;
                
                onProfileCreated(profile);
            } else {
                setError("Failed to create profile. Please try again.");
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to initialize profile. Ensure backend server is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 650, mx: "auto", mt: 4, p: 2 }}>
            <Card sx={{ p: 1, background: "rgba(17, 24, 39, 0.95)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography variant="h4" align="center" gutterBottom color="primary" sx={{ fontWeight: "bold" }}>
                        Configure Mock Interview
                    </Typography>
                    <Typography variant="body2" align="center" color="textSecondary" sx={{ mb: 4 }}>
                        Upload a resume for a customized check, or skip upload to focus purely on a specific custom topic!
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <form onSubmit={handleSubmit}>
                        {/* File Upload Box (Optional) */}
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 3,
                                mb: 3,
                                textAlign: "center",
                                cursor: "pointer",
                                borderStyle: "dashed",
                                borderColor: file ? "secondary.main" : "rgba(255, 255, 255, 0.2)",
                                background: "rgba(255, 255, 255, 0.02)",
                                position: "relative",
                                "&:hover": {
                                    background: "rgba(255, 255, 255, 0.04)"
                                }
                            }}
                            component="label"
                        >
                            <input
                                type="file"
                                accept=".pdf"
                                hidden
                                onChange={handleFileChange}
                            />
                            {file ? (
                                <Box>
                                    <CloudUploadIcon sx={{ fontSize: 40, mb: 1, color: "secondary.main" }} />
                                    <Typography variant="body1" color="textPrimary">
                                        {file.name}
                                    </Typography>
                                    <IconButton 
                                        onClick={handleClearFile} 
                                        size="small" 
                                        color="error" 
                                        sx={{ position: "absolute", top: 10, right: 10 }}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </Box>
                            ) : (
                                <Box>
                                    <CloudUploadIcon sx={{ fontSize: 40, mb: 1, color: "text.secondary" }} />
                                    <Typography variant="body1">
                                        Drag & Drop or Click to Select Resume (Optional)
                                    </Typography>
                                    <Typography variant="caption" color="textSecondary">
                                        Parsing resume helps AI ask tailored questions based on your background.
                                    </Typography>
                                </Box>
                            )}
                        </Paper>

                        {/* Custom Topic Focus (NEW) */}
                        <TextField
                            label="Target Topic Focus (Highly Recommended)"
                            variant="outlined"
                            fullWidth
                            value={topicFocus}
                            onChange={(e) => setTopicFocus(e.target.value)}
                            sx={{ mb: 3 }}
                            placeholder="e.g. React Hooks, MongoDB Indexes, HR Behavioral round"
                            helperText="Enter a specific topic you want to test. AI will focus questions on this topic."
                        />

                        {/* Target Role & Experience */}
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Target Job Role"
                                    variant="outlined"
                                    fullWidth
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                    placeholder="e.g. Node.js Developer"
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    label="Experience Level"
                                    value={experienceLevel}
                                    onChange={(e) => setExperienceLevel(e.target.value)}
                                    fullWidth
                                    required
                                >
                                    <MenuItem value="Fresher">Fresher / Intern</MenuItem>
                                    <MenuItem value="Junior">Junior Developer (1-3 yrs)</MenuItem>
                                    <MenuItem value="Senior">Senior Developer (4+ yrs)</MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>

                        {/* Difficulty & Question Count (NEW) */}
                        <Grid container spacing={2} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    label="Difficulty Level"
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    fullWidth
                                    required
                                >
                                    <MenuItem value="Easy">Easy</MenuItem>
                                    <MenuItem value="Medium">Medium</MenuItem>
                                    <MenuItem value="Hard">Hard (Deep Technical)</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    label="Question Count"
                                    value={questionCount}
                                    onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                                    fullWidth
                                    required
                                >
                                    <MenuItem value={3}>3 Questions (Fast Check)</MenuItem>
                                    <MenuItem value={5}>5 Questions (Standard)</MenuItem>
                                    <MenuItem value={8}>8 Questions (Detailed)</MenuItem>
                                    <MenuItem value={10}>10 Questions (Complete Test)</MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>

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
                            {loading ? "AI Setting Up Panel..." : "Start Mock Interview"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default ResumeUpload;
