import React from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Register from "./pages/register";
import Login from "./pages/login";
import Chat from "./pages/Chat";

function HomeGate() {
  const { me } = useAuth();
  if (me) return <Chat />;
  return (
    <div style={{ maxWidth: 640, margin: "40px auto" }}>
      <Login />
      <hr />
      <Register />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HomeGate />
    </AuthProvider>
  );
}