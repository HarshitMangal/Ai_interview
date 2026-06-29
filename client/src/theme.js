import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: "#6366F1", // Indigo
            contrastText: "#FFFFFF"
        },
        secondary: {
            main: "#10B981", // Emerald Green
            contrastText: "#FFFFFF"
        },
        background: {
            default: "#0B0F19", // Dark Obsidian Slate
            paper: "#111827" // Card Background
        },
        text: {
            primary: "#F3F4F6",
            secondary: "#9CA3AF"
        }
    },
    typography: {
        fontFamily: "'Outfit', 'Inter', 'Roboto', 'sans-serif'",
        h4: {
            fontWeight: 700
        },
        h5: {
            fontWeight: 600
        },
        h6: {
            fontWeight: 600
        },
        button: {
            textTransform: "none",
            fontWeight: 600
        }
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                    borderRadius: 12,
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: "none"
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: "8px 16px"
                }
            }
        }
    }
});

export default theme;
