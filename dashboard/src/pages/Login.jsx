import React, { useState } from "react";
import {
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  Box,
  Typography,
  Container,
} from "@mui/material";

function Login({ setIsAuthenticated, setUser }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:1337/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        setLoading(false);
        return;
      }

      // Save session
      localStorage.setItem("token", data.user.id);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Update App state — triggers re-render and redirect
      setUser(data.user);
      setIsAuthenticated(true);

    } catch (err) {
      console.error("❌ Login Error:", err);
      setError("Cannot connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        width: "100vw",
        bgcolor: "#112D4E",
      }}
    >
      <Container maxWidth="xs">
        <Box sx={{ p: 4, boxShadow: 5, borderRadius: 3, bgcolor: "white" }}>
          <Typography variant="h5" fontWeight="bold" sx={{ color: "#112D4E", mb: 1 }}>
            Student Information System
          </Typography>
          <Typography variant="body2" sx={{ color: "#98A1BC", mb: 2 }}>
            Sign in to continue
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Email"
              name="email"
              type="email"
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Password"
              name="password"
              type="password"
              required
            />

            <FormControlLabel control={<Checkbox />} label="Remember me" />

            {error && (
              <Typography color="error" fontSize={14} sx={{ mt: 1 }}>
                {error}
              </Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ mt: 2, backgroundColor: "#112D4E" }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Login;