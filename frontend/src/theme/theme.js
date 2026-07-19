import { createTheme } from "@mui/material/styles";

const commonSettings = {
  typography: {
    fontFamily: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`,

    h1: {
      fontSize: "2.5rem",
      fontWeight: 700,
    },

    h2: {
      fontSize: "2rem",
      fontWeight: 700,
    },

    h3: {
      fontSize: "1.5rem",
      fontWeight: 600,
    },

    h4: {
      fontSize: "1.25rem",
      fontWeight: 600,
    },

    h5: {
      fontSize: "1.1rem",
      fontWeight: 600,
    },

    body1: {
      fontSize: "1rem",
    },

    body2: {
      fontSize: "0.9rem",
    },

    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "10px 20px",
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        fullWidth: true,
      },
    },
  },
};

export const lightTheme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#2563eb",
    },

    secondary: {
      main: "#7c3aed",
    },

    success: {
      main: "#22c55e",
    },

    error: {
      main: "#ef4444",
    },

    warning: {
      main: "#f59e0b",
    },

    background: {
      default: "#f5f7fb",
      paper: "#ffffff",
    },
  },

  ...commonSettings,
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",

    primary: {
      main: "#60a5fa",
    },

    secondary: {
      main: "#a78bfa",
    },

    success: {
      main: "#4ade80",
    },

    error: {
      main: "#f87171",
    },

    warning: {
      main: "#fbbf24",
    },

    background: {
      default: "#121212",
      paper: "#1d1d1d",
    },
  },

  ...commonSettings,
});