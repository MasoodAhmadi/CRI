import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const INACTIVITY_LIMIT = 30 * 60 * 1000;

const SessionManager = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let inactivityTimer;

    const clearSession = (message) => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("expiresAt");
      localStorage.removeItem("lastActivityAt");

      clearTimeout(inactivityTimer);

      toast.info(message);
      navigate("/login", { replace: true });
    };

    const checkSession = () => {
      const token = localStorage.getItem("token");

      if (!token) {
        clearTimeout(inactivityTimer);
        return;
      }

      const expiresAt = Number(localStorage.getItem("expiresAt"));

      if (!expiresAt || Date.now() >= expiresAt) {
        clearSession("Your 12-hour session has expired. Please log in again.");
        return;
      }

      const lastActivity = Number(localStorage.getItem("lastActivityAt"));

      if (lastActivity && Date.now() - lastActivity >= INACTIVITY_LIMIT) {
        clearSession("You have been logged out due to inactivity.");
        return;
      }

      startInactivityTimer();
    };

    const startInactivityTimer = () => {
      clearTimeout(inactivityTimer);

      if (!localStorage.getItem("token")) return;

      inactivityTimer = setTimeout(() => {
        clearSession("You have been logged out due to inactivity.");
      }, INACTIVITY_LIMIT);
    };

    const handleActivity = () => {
      if (!localStorage.getItem("token")) return;

      localStorage.setItem("lastActivityAt", String(Date.now()));
      startInactivityTimer();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        checkSession();
      }
    };

    const handleLogin = () => {
      localStorage.setItem("lastActivityAt", String(Date.now()));
      checkSession();
    };

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "scroll",
    ];

    checkSession();

    activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    window.addEventListener("auth-session-updated", handleLogin);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("focus", checkSession);

    window.addEventListener("storage", checkSession);

    const expiryInterval = setInterval(checkSession, 10000);

    return () => {
      clearTimeout(inactivityTimer);
      clearInterval(expiryInterval);

      activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });

      window.removeEventListener("auth-session-updated", handleLogin);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("focus", checkSession);
      window.removeEventListener("storage", checkSession);
    };
  }, [navigate]);

  return null;
};

export default SessionManager;
