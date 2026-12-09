import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner } from "react-bootstrap";
import { PeopleFill } from "react-bootstrap-icons";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);

// Retry failed requests
const fetchWithRetry = async (url, signal, retries = 3, delay = 1500) => {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, { signal });

      if (!response.ok) {
        let message = "Failed to load teams.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Response did not contain valid JSON
        }

        throw new Error(message);
      }

      return await response.json();
    } catch (error) {
      if (error.name === "AbortError") {
        throw error;
      }

      lastError = error;

      if (attempt < retries) {
        console.warn(
          `Teams fetch attempt ${attempt} failed. Retrying...`,
          error.message,
        );

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
};

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTeams = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await fetchWithRetry(
          `${API_BASE_URL}/api/events`,
          controller.signal,
        );

        const events = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        const approvedTeams = events.flatMap((event) =>
          (event.teamRegistrations || [])
            .filter((team) => team.status === "Approved")
            .map((team) => ({
              ...team,
              eventId: event._id,
              eventTitle: event.title,
            })),
        );

        if (!controller.signal.aborted) {
          setTeams(approvedTeams);
        }
      } catch (err) {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          console.error("Fetch teams error:", err);
          setError(err.message || "Unable to load teams.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTeams();

    return () => controller.abort();
  }, []);

  const getTeamLogo = (teamName) => {
    const logos = {
      amo: "/amo.png",
      "mis-e-ainak": "/ainak.png",
      spenghar: "/spenghar.png",
      "band-e-amir": "/band.png",
      pamir: "/pamir.png",
    };

    return logos[teamName?.trim().toLowerCase()] || null;
  };

  return (
    <div className="teams-page py-5">
      <Container>
        <div className="text-center mb-5">
          <h1 className="fw-bold">Our Teams</h1>
          <p className="text-muted">
            Meet the teams participating in Shpageeza, Hervanta, Tampere -
            Finland
          </p>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <p className="text-muted mt-2">Loading teams...</p>
          </div>
        ) : error ? (
          <div className="text-center text-danger py-5">{error}</div>
        ) : teams.length === 0 ? (
          <div className="text-center py-5">
            <PeopleFill size={45} className="text-muted mb-3" />
            <h5>No approved teams available yet.</h5>
          </div>
        ) : (
          <Row className="g-4">
            {teams.map((team) => {
              const logoUrl = getTeamLogo(team.teamName);

              return (
                <Col
                  key={`${team.eventId}-${team._id}`}
                  xs={12}
                  sm={6}
                  md={4}
                  lg={3}
                >
                  <Card className="team-card">
                    {logoUrl ? (
                      <Card.Img
                        src={logoUrl}
                        alt={`${team.teamName} logo`}
                        className="team-card-image"
                      />
                    ) : (
                      <div className="team-image-placeholder">
                        <PeopleFill size={65} />
                      </div>
                    )}

                    <Card.ImgOverlay className="team-card-overlay">
                      <Card.Title className="team-name">
                        {team.teamName}
                      </Card.Title>
                    </Card.ImgOverlay>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>

      <style>{`
        .teams-page {
          min-height: 70vh;
          background: #f7f9f8;
        }

        .team-card {
          position: relative;
          height: 300px;
          overflow: hidden;
          border: none;
          border-radius: 16px;
          background: #e8f5e9;
          transition: transform 0.3s ease,
                      box-shadow 0.3s ease;
        }

        .team-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }

        .team-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }

        .team-card:hover .team-card-image {
          transform: scale(1.05);
        }

        .team-card-overlay {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding: 20px;
          background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.85),
            rgba(0, 0, 0, 0.2) 45%,
            transparent 75%
          );
        }

        .team-name {
          width: 100%;
          margin: 0;
          padding: 12px;
          color: #fff;
          text-align: center;
          font-size: 1.4rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .team-image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #198754;
        }

        @media (max-width: 576px) {
          .team-card {
            height: 240px;
          }

          .team-name {
            font-size: 1.1rem;
          }
        }
      `}</style>
    </div>
  );
}
