import "../App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";

import Home from "./Home";
import Students from "./Students";
import Users from "./Users";
import Login from "./Login";
import Sidebar from "./Sidebar";

// ✅ Must be OUTSIDE App so React doesn't recreate it on every render
function Layout({ children, onLogout, user }) {
  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar onLogout={onLogout} user={user} />
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          backgroundColor: "#f5f5f5",
        }}
      >
        {children}
      </main>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("token")
  );
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/" replace />
              : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
          }
        />

        {/* HOME */}
        <Route
          path="/"
          element={
            isAuthenticated
              ? (
                <Layout onLogout={handleLogout} user={user}>
                  <Home user={user} />
                </Layout>
              )
              : <Navigate to="/login" replace />
          }
        />

        {/* STUDENTS */}
        <Route
          path="/students"
          element={
            isAuthenticated
              ? (
                <Layout onLogout={handleLogout} user={user}>
                  <Students />
                </Layout>
              )
              : <Navigate to="/login" replace />
          }
        />

        {/* USERS */}
        <Route
          path="/users"
          element={
            isAuthenticated
              ? (
                <Layout onLogout={handleLogout} user={user}>
                  <Users />
                </Layout>
              )
              : <Navigate to="/login" replace />
          }
        />

        {/* CATCH ALL */}
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;