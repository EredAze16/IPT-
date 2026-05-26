import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  TextField, Button, Table, TableBody, TableCell,
  TableHead, TableRow, Container, Paper, Typography,
  Box, IconButton, InputAdornment, CircularProgress
} from "@mui/material";
import { Visibility, VisibilityOff, Delete, Edit, PersonAdd } from "@mui/icons-material";

const API_URL = "http://localhost:1337";

function Users() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/users`);
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("❌ Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ADD USER
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return alert("Please fill all fields");

    try {
      await axios.post(`${API_URL}/add-user-db`, { name, email, password });
      alert("✅ User added successfully!");
      resetForm();
      fetchUsers();
    } catch (err) {
      alert("❌ Failed to add user");
    }
  };

  // UPDATE USER
  const handleUpdate = async () => {
    if (!name || !email) return alert("Name and Email are required");

    try {
      await axios.put(`${API_URL}/edit-user-db/${editId}`, {
        name,
        email,
        password // Keep password updated if changed
      });
      alert("✅ User updated successfully!");
      resetForm();
      fetchUsers();
    } catch (err) {
      alert("❌ Update failed");
    }
  };

  // DELETE USER
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`${API_URL}/delete-user-db/${id}`);
      alert("🗑️ User deleted successfully!");
      fetchUsers();
    } catch (err) {
      alert("❌ Delete failed");
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setEditId(null);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" gutterBottom sx={{ color: "#555879", fontWeight: "bold" }}>
          User Management
        </Typography>

        <Box component="form" onSubmit={editId ? (e) => e.preventDefault() : handleSubmit} sx={{ mb: 4 }}>
          <TextField
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
          />
          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
          />
          <TextField
            label={editId ? "New Password (Optional)" : "Password"}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ mt: 2, display: "flex", gap: 2 }}>
            {editId ? (
              <>
                <Button variant="contained" color="secondary" onClick={handleUpdate} startIcon={<Edit />}>
                  Update User
                </Button>
                <Button variant="outlined" onClick={resetForm}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button type="submit" variant="contained" sx={{ backgroundColor: "#555879" }} startIcon={<PersonAdd />}>
                Add User
              </Button>
            )}
          </Box>
        </Box>

        <Typography variant="h6" sx={{ mb: 2, color: "#98A1BC" }}>
          Registered Users
        </Typography>
        
        <Table>
          <TableHead sx={{ backgroundColor: "#f4f7f6" }}>
            <TableRow>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} align="center"><CircularProgress size={24} sx={{ my: 2 }} /></TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center">No users found</TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u._id} hover>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell align="right">
                    <IconButton color="primary" onClick={() => {
                      setName(u.name);
                      setEmail(u.email);
                      setPassword(""); // Don't show hashed password in the field
                      setEditId(u._id);
                    }}>
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(u._id)}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}

export default Users;