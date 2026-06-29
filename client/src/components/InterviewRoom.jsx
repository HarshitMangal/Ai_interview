import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    Button, 
    CircularProgress, 
    TextField, 
    IconButton,
    LinearProgress,
    Stack
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";
import SendIcon from "@mui/icons-material/Send";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";

const InterviewRoom = ({ userProfile, onInterviewCompleted }) => {
    const [sessionId, setSessionId] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState("");
    const [userAnswer, setUserAnswer] = useState("");
    const [questionNumber, setQuestionNumber] = useState(1);
    const [totalQuestions] = useState(userProfile.questionCount || 5);
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [error, setError] = useState("");

    // Timer state
    const [timeLeft, setTimeLeft] = useState(60); // 60 seconds limit per question
    const timerRef = useRef(null);

    // Initialize Web Speech Recognition
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const rec = new SpeechRecognition();
            rec.continuous = true;
            rec.interimResults = true;
            rec.lang = "en-US";

            rec.onresult = (event) => {
                let interimTranscript = "";
                let finalTranscript = "";

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                setUserAnswer((prev) => prev + (finalTranscript || interimTranscript));
            };

            rec.onerror = (e) => {
                console.error("Speech recognition error:", e.error);
                setIsListening(false);
            };

            rec.onend = () => {
                setIsListening(false);
            };

            setRecognition(rec);
        }
    }, []);

    // Start interview on load
    useEffect(() => {
        const startSession = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                const response = await axios.post("http://localhost:8000/api/interview/start", {
                    userProfileId: userProfile._id,
                    difficulty: userProfile.difficulty,
                    questionCount: userProfile.questionCount
                }, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                
                setSessionId(response.data.sessionId);
                setCurrentQuestion(response.data.firstQuestion);
                speakText(response.data.firstQuestion);
                resetTimer();
            } catch (err) {
                console.error(err);
                setError("Failed to start session. Ensure server is online.");
            } finally {
                setLoading(false);
            }
        };

        startSession();

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            window.speechSynthesis.cancel();
        };
    }, [userProfile]);

    // Timer Countdown logic
    useEffect(() => {
        if (sessionId && !loading) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        // Auto-submit if time runs out
                        handleAutoSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [sessionId, questionNumber, loading]);

    const resetTimer = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setTimeLeft(60); // Reset to 60 seconds
    };

    const handleAutoSubmit = () => {
        console.log("Time ran out! Auto-submitting response.");
        handleSubmitAnswer();
    };

    // Text to Speech Helper
    const speakText = (text) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            window.speechSynthesis.speak(utterance);
        }
    };

    // Toggle Mic Recording
    const toggleListening = () => {
        if (!recognition) {
            alert("Speech recognition is not supported in this browser. Please type your answer manually.");
            return;
        }

        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            setUserAnswer(""); // Clear response on new recording
            recognition.start();
            setIsListening(true);
        }
    };

    // Submit answer to backend
    const handleSubmitAnswer = async () => {
        const submissionAnswer = userAnswer.trim() || "Candidate did not provide a response in time.";
        setLoading(true);
        resetTimer();

        if (isListening && recognition) {
            recognition.stop();
            setIsListening(false);
        }

        try {
            const token = localStorage.getItem("token");
            const response = await axios.post("http://localhost:8000/api/interview/answer", {
                sessionId,
                userAnswer: submissionAnswer
            }, {
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = response.data;
            if (data.isFinished) {
                onInterviewCompleted(data.session);
            } else {
                setQuestionNumber((prev) => prev + 1);
                setCurrentQuestion(data.nextQuestion);
                setUserAnswer("");
                speakText(data.nextQuestion);
                resetTimer();
            }
        } catch (err) {
            console.error(err);
            alert("Error submitting response. Try again.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && !currentQuestion) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "300px" }}>
                <CircularProgress color="primary" />
                <Typography variant="body1" sx={{ ml: 2 }}>Setting up AI Interview Panel...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 750, mx: "auto", mt: 4, p: 2 }}>
            <Card sx={{ background: "rgba(17, 24, 39, 0.95)", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                <CardContent sx={{ p: 4 }}>
                    {/* Header Details */}
                    <Box sx={{ mb: 3 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="subtitle2" color="primary" sx={{ fontWeight: "bold" }}>
                                Question {questionNumber} of {totalQuestions}
                            </Typography>
                            {/* Time Left Counter */}
                            <Stack direction="row" spacing={0.5} alignItems="center" color={timeLeft < 15 ? "error.main" : "text.secondary"}>
                                <TimerOutlinedIcon fontSize="small" />
                                <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                                    {timeLeft}s remaining
                                </Typography>
                            </Stack>
                        </Stack>
                        <LinearProgress 
                            variant="determinate" 
                            value={(questionNumber / totalQuestions) * 100} 
                            color="primary"
                            sx={{ height: 6, borderRadius: 3 }}
                        />
                    </Box>

                    {/* AI Question Box */}
                    <Box sx={{ mb: 4, background: "rgba(255, 255, 255, 0.02)", p: 3, borderRadius: 2, borderLeft: "4px solid #6366F1", position: "relative" }}>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                            <Typography variant="caption" color="primary" sx={{ fontWeight: "bold", letterSpacing: "1px" }}>
                                AI INTERVIEW PANEL:
                            </Typography>
                            <IconButton onClick={() => speakText(currentQuestion)} size="small" color="primary">
                                <VolumeUpIcon fontSize="small" />
                            </IconButton>
                        </Stack>
                        <Typography variant="h6" sx={{ lineHeight: 1.5, fontWeight: "normal", fontSize: "1.15rem" }}>
                            {currentQuestion}
                        </Typography>
                    </Box>

                    {/* Audio Waveform Animation (NEW) */}
                    {isListening && (
                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "4px", height: 40, mb: 3 }}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                                <Box
                                    key={bar}
                                    sx={{
                                        width: 4,
                                        bgcolor: "secondary.main",
                                        borderRadius: "2px",
                                        "@keyframes bounce": {
                                            "0%, 100%": { height: 10 },
                                            "50%": { height: 35 }
                                        },
                                        animation: `bounce ${0.4 + bar * 0.1}s ease-in-out infinite`
                                    }}
                                />
                            ))}
                        </Box>
                    )}

                    {/* Answer input */}
                    <TextField
                        multiline
                        rows={4}
                        variant="outlined"
                        fullWidth
                        placeholder="Click the microphone to speak your answer, or type here directly..."
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        sx={{ mb: 4 }}
                        disabled={loading}
                    />

                    {/* Controls */}
                    <Stack direction="row" spacing={3} justifyContent="center" alignItems="center">
                        <IconButton
                            onClick={toggleListening}
                            color={isListening ? "error" : "primary"}
                            disabled={loading}
                            sx={{
                                width: 70,
                                height: 70,
                                border: "2px solid",
                                borderColor: isListening ? "error.main" : "primary.main",
                                background: isListening ? "rgba(239, 68, 68, 0.08)" : "rgba(99, 102, 241, 0.03)",
                                "@keyframes recordGlow": {
                                    "0%": { transform: "scale(1)" },
                                    "50%": { transform: "scale(1.08)", boxShadow: "0 0 15px rgba(239, 68, 68, 0.4)" },
                                    "100%": { transform: "scale(1)" }
                                },
                                animation: isListening ? "recordGlow 1.5s infinite" : "none",
                                "&:hover": {
                                    background: isListening ? "rgba(239, 68, 68, 0.15)" : "rgba(99, 102, 241, 0.1)"
                                }
                            }}
                        >
                            {isListening ? <StopIcon sx={{ fontSize: 32 }} /> : <MicIcon sx={{ fontSize: 32 }} />}
                        </IconButton>

                        <Button
                            variant="contained"
                            color="secondary"
                            size="large"
                            onClick={handleSubmitAnswer}
                            disabled={loading}
                            endIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                            sx={{ px: 4, height: 50 }}
                        >
                            {questionNumber === totalQuestions ? "Submit & Finish" : "Submit Answer"}
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
};

export default InterviewRoom;
