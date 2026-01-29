//register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Register({ setCurrentUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();

    // Simple validation
    if (!email || !password || !username) {
      setError("Please fill in all fields");
      return;
    }

    // Save user in localStorage (you can later expand to a real backend)
    const users = JSON.parse(localStorage.getItem("users") || "[]");

    // Check if user already exists
    if (users.find((user) => user.email === email)) {
      setError("User already exists");
      return;
    }

    // Convert uploaded profile image to base64
    let profileData = "default.png";
    if (profile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        profileData = reader.result;
        const newUser = { email, password, username, profile: profileData };
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));

        // Set current user
        setCurrentUser(username);

        // Redirect to chat page
        navigate("/chat");
      };
      reader.readAsDataURL(profile);
      return;
    }

    const newUser = { email, password, username, profile: profileData };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    // Set current user
    setCurrentUser(username);

    // Redirect to chat page
    navigate("/chat");
  };

  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <h1 style={styles.title}>Register</h1>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleRegister} style={styles.form}>
          <input
            type="text"
            placeholder="Username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
          />
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}

          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProfile(e.target.files[0])}
            style={styles.input}
          />
          <button type="submit" style={styles.button}>
            Register
          </button>
        </form>
        <p style={styles.footerText}>
          Already registered? <Link to="/login" style={styles.link}>Login</Link>
        </p>
      </div>
    </div>
  );
}

// Inline styles for simplicity
const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#1e1e1e",
  },
  formContainer: {
    backgroundColor: "#2c2c2c",
    padding: "40px",
    borderRadius: "12px",
    width: "350px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
  },
  title: {
    color: "#fff",
    marginBottom: "20px",
    textAlign: "center",
  },
  error: {
    color: "red",
    marginBottom: "10px",
    textAlign: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    outline: "none",
    fontSize: "16px",
    backgroundColor: "#3a3a3a",
    color: "#fff",
  },
  button: {
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#27ae60",
    color: "#fff",
    fontSize: "16px",
    cursor: "pointer",
    transition: "0.3s",
  },
  footerText: {
    marginTop: "15px",
    color: "#ccc",
    textAlign: "center",
  },
  link: {
    color: "#27ae60",
    textDecoration: "none",
  },
};