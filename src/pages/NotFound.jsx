import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";
// import "./NotFoundPage.css";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="not-found-background">
        <div className="not-found-circle circle-one"></div>
        <div className="not-found-circle circle-two"></div>
      </div>

      <div className="not-found-content">
        <div className="not-found-logo">
          <span className="logo-icon">
            <i className="bi bi-trophy-fill"></i>
          </span>
          <span>SHAPGEEZA CRICKET</span>
        </div>

        <div className="not-found-illustration">
          <div className="cricket-ball">
            <div className="ball-seam"></div>
          </div>
          <div className="error-number">404</div>
        </div>

        <div className="not-found-message">
          <span className="not-found-tag">PAGE NOT FOUND</span>

          <h1>Oops! You're off the pitch.</h1>

          <p>
            Looks like this page has gone out of play. The page you're looking
            for may have been moved, removed, or is temporarily unavailable.
          </p>
        </div>

        <div className="not-found-actions">
          <Button className="home-button" onClick={() => navigate("/")}>
            <i className="bi bi-house-door-fill me-2"></i>
            Back to Home
          </Button>

          <Button
            variant="outline-secondary"
            className="back-button"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Go Back
          </Button>
        </div>

        <div className="not-found-footer">
          <span></span>
          <p>SHAPGEEZA CRICKET · EVERY BALL COUNTS</p>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
