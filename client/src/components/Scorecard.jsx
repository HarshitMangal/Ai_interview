import React from "react";
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    Button, 
    Grid, 
    Accordion, 
    AccordionSummary, 
    AccordionDetails,
    Chip,
    Stack,
    Divider
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const Scorecard = ({ session, onReset }) => {
    const { finalScorecard, conversation, userProfile } = session;
    const overallScore = finalScorecard?.overallScore || 0;

    // Helper to get score color
    const getScoreColor = (score) => {
        if (score >= 8) return "success";
        if (score >= 5) return "warning";
        return "error";
    };

    return (
        <Box sx={{ maxWidth: 850, mx: "auto", mt: 6, p: 2 }}>
            {/* Header Score Card */}
            <Card sx={{ mb: 4, background: "rgba(17, 24, 39, 0.95)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                <CardContent sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="h4" color="secondary" gutterBottom>
                        Interview Completed! 🎉
                    </Typography>
                    <Typography variant="subtitle1" color="textSecondary" sx={{ mb: 3 }}>
                        Performance Analysis for {userProfile?.candidateName || "Candidate"} ({userProfile?.targetRole})
                    </Typography>

                    {/* Overall Score Circle Indicator */}
                    <Box sx={{ position: "relative", display: "inline-flex", mb: 3 }}>
                        <Box
                            sx={{
                                width: 120,
                                height: 120,
                                borderRadius: "50%",
                                background: "rgba(16, 185, 129, 0.1)",
                                border: "4px solid",
                                borderColor: "secondary.main",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center"
                            }}
                        >
                            <Typography variant="h3" sx={{ fontWeight: "bold", color: "secondary.main" }}>
                                {overallScore}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                                Out of 10
                            </Typography>
                        </Box>
                    </Box>
                </CardContent>
            </Card>

            {/* Strengths & Weaknesses Grids */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* Strengths Card */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: "100%", background: "rgba(17, 24, 39, 0.9)" }}>
                        <CardContent>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                                <CheckCircleIcon color="success" />
                                <Typography variant="h6" color="success.main">Key Strengths</Typography>
                            </Stack>
                            <Divider sx={{ mb: 2 }} />
                            <Stack spacing={1}>
                                {finalScorecard?.strengths?.map((strength, index) => (
                                    <Chip 
                                        key={index} 
                                        label={strength} 
                                        color="success" 
                                        variant="outlined" 
                                        sx={{ justifyContent: "flex-start", py: 2, height: "auto", "& .MuiChip-label": { whiteSpace: "normal" } }}
                                    />
                                )) || <Typography variant="body2" color="textSecondary">No specific strengths recorded.</Typography>}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Weaknesses Card */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: "100%", background: "rgba(17, 24, 39, 0.9)" }}>
                        <CardContent>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                                <ErrorIcon color="warning" />
                                <Typography variant="h6" color="warning.main">Areas for Improvement</Typography>
                            </Stack>
                            <Divider sx={{ mb: 2 }} />
                            <Stack spacing={1}>
                                {finalScorecard?.improvementAreas?.map((improvement, index) => (
                                    <Chip 
                                        key={index} 
                                        label={improvement} 
                                        color="warning" 
                                        variant="outlined" 
                                        sx={{ justifyContent: "flex-start", py: 2, height: "auto", "& .MuiChip-label": { whiteSpace: "normal" } }}
                                    />
                                )) || <Typography variant="body2" color="textSecondary">No specific improvements recorded.</Typography>}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Q&A Detailed Breakdown Accordions */}
            <Typography variant="h6" sx={{ mb: 2, color: "primary.main" }}>
                Detailed Question & Answer Logs:
            </Typography>

            <Box sx={{ mb: 4 }}>
                {conversation?.map((turn, index) => (
                    <Accordion key={index} sx={{ background: "rgba(17, 24, 39, 0.8)", mb: 1, border: "1px solid rgba(255,255,255,0.05)" }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ width: "100%", pr: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                                    Q{index + 1}: {turn.question.substring(0, 50)}...
                                </Typography>
                                <Chip 
                                    label={`Score: ${turn.score}/10`} 
                                    color={getScoreColor(turn.score)}
                                    size="small"
                                />
                            </Stack>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Box sx={{ p: 1 }}>
                                <Typography variant="caption" color="primary" display="block" gutterBottom sx={{ fontWeight: "bold" }}>
                                    QUESTION ASKED:
                                </Typography>
                                <Typography variant="body1" sx={{ mb: 2 }}>{turn.question}</Typography>

                                <Typography variant="caption" color="secondary" display="block" gutterBottom sx={{ fontWeight: "bold" }}>
                                    YOUR RESPONSE:
                                </Typography>
                                <Typography variant="body1" sx={{ mb: 2, fontStyle: "italic", color: "text.secondary" }}>
                                    "{turn.userAnswer || "No answer provided"}"
                                </Typography>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="caption" color="success" display="block" gutterBottom sx={{ fontWeight: "bold" }}>
                                    EVALUATION FEEDBACK:
                                </Typography>
                                <Typography variant="body2" color="text.primary">{turn.feedback || "Feedback pending."}</Typography>
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Box>

            {/* Start New Session Action Button */}
            <Box sx={{ textAlign: "center", mb: 6 }}>
                <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={onReset}
                    startIcon={<RestartAltIcon />}
                    sx={{ px: 4, py: 1.5 }}
                >
                    Start A New Mock Interview
                </Button>
            </Box>
        </Box>
    );
};

export default Scorecard;
