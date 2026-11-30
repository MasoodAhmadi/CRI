import React, { useState } from "react";
import Login from "./login";

const AuthModal = ({ onClose, onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState("login");

  const openLogin = () => {
    setAuthMode("login");
  };

  const openRegister = () => {
    setAuthMode("register");
  };

  return (
    <>
      {authMode === "login" && (
        <Login
          onSwitchToRegister={openRegister}
          onClose={onClose}
          onLoginSuccess={onLoginSuccess}
        />
      )}
    </>
  );
};

export default AuthModal;
