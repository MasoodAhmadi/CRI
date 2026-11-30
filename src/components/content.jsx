import { image3 } from "../utils/links";
import { useNavigate } from "react-router-dom";
import countryFlags from "../utils/countryFlags";
import React, { useEffect, useState } from "react";
import { Row, Col, Spinner } from "react-bootstrap";
import { Receipt, ArrowRight } from "react-bootstrap-icons";
import { Calendar2CheckFill, PeopleFill } from "react-bootstrap-icons";
import { Container, Card as BootstrapCard, Badge } from "react-bootstrap";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

export default function Content() {
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchMatches = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE_URL}/api/matches`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Matches API failed: ${res.status}`);
        }

        const response = await res.json();
        const matchData = Array.isArray(response) ? response : response.data;

        if (!Array.isArray(matchData)) {
          throw new Error("Invalid matches API response");
        }

        setMatches(matchData.slice(0, 3));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
          setError("Unable to load latest matches.");
          setMatches([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMatches();

    return () => controller.abort();
  }, []);

  const exploreItems = [
    {
      title: "Events",
      description: "Discover upcoming and past cricket events.",
      icon: <Calendar2CheckFill size={38} />,
      color: "#198754",
      path: "/events",
    },
    {
      title: "Teams",
      description: "Explore participating teams and their profiles.",
      icon: <PeopleFill size={38} />,
      color: "#dc3545",
      path: "/teams",
    },
    {
      title: "Matches",
      description: "View match schedules, scores and results.",
      icon: <Receipt size={38} />,
      color: "#0d6efd",
      path: "/matches",
    },
  ];

  return (
    <Container fluid className="">
      <section className="mb-5 mt-5 p-4">
        <div className="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap">
          <div>
            <h3 className="fw-bold mb-1">Latest Matches</h3>
            <p className="text-muted mb-0 small">
              Catch up on the latest action
            </p>
          </div>

          <button
            className="btn btn-outline-success rounded-pill px-3"
            onClick={() => navigate("/matches")}
          >
            All Matches <ArrowRight />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : error ? (
          <div className="alert alert-warning">{error}</div>
        ) : matches.length === 0 ? (
          <div className="text-center py-4 bg-light rounded-4">
            No recent matches available.
          </div>
        ) : (
          <Row className="g-3">
            {matches.map((match) => (
              <Col lg={4} md={6} sm={12} key={match._id}>
                <BootstrapCard className="border-0 h-100 shadow-sm rounded-4">
                  <BootstrapCard.Body className="p-3 p-md-4">
                    <div className="d-flex justify-content-between mb-4">
                      <Badge bg="success">{match.format}</Badge>
                      <small className="text-muted">{match.date}</small>
                    </div>

                    <div className="d-flex align-items-center justify-content-between">
                      <div className="text-center flex-fill">
                        <img
                          src={countryFlags[match.team1?.name]}
                          alt={match.team1?.name || "Team 1"}
                          style={{
                            width: 48,
                            height: 32,
                            objectFit: "cover",
                            borderRadius: 5,
                          }}
                        />
                        <h6 className="fw-bold mt-2 mb-2">
                          {match.team1?.name}
                        </h6>
                        <Badge bg="primary">{match.team1?.score ?? "-"}</Badge>
                      </div>

                      <div className="fw-bold text-secondary px-2">VS</div>

                      <div className="text-center flex-fill">
                        <img
                          src={countryFlags[match.team2?.name]}
                          alt={match.team2?.name || "Team 2"}
                          style={{
                            width: 48,
                            height: 32,
                            objectFit: "cover",
                            borderRadius: 5,
                          }}
                        />
                        <h6 className="fw-bold mt-2 mb-2">
                          {match.team2?.name}
                        </h6>
                        <Badge bg="danger">{match.team2?.score ?? "-"}</Badge>
                      </div>
                    </div>

                    <div className="bg-light rounded-3 text-center p-2 mt-4">
                      <small className="text-muted">
                        {match.winner
                          ? `Winner: ${match.winner} - ${match.result}`
                          : "Match Result Pending"}
                      </small>
                    </div>
                  </BootstrapCard.Body>
                </BootstrapCard>
              </Col>
            ))}
          </Row>
        )}
      </section>

      {/* Explore */}

      {/* Explore Section */}
      <section className="mt-5 py-4">
        {/* Heading */}
        <div className="text-center mb-4">
          <h3 className="fw-bold mb-2">Explore</h3>
          <p className="text-muted mb-0">Explore events, teams and matches</p>
        </div>

        {/* Navigation Cards */}
        <Row className="g-4 justify-content-center">
          {exploreItems.map((item) => (
            <Col xs={6} md={4} lg={3} key={item.title}>
              <BootstrapCard
                onClick={() => navigate(item.path)}
                className="border-0 shadow-sm h-100 text-center"
                style={{
                  cursor: "pointer",
                  borderRadius: "18px",
                  transition: "all 0.25s ease",
                  minHeight: "190px",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 25px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 2px 8px rgba(0,0,0,0.08)";
                }}
              >
                <BootstrapCard.Body className="d-flex flex-column align-items-center justify-content-center p-4">
                  {/* Centered Icon */}
                  <div
                    className="d-flex align-items-center justify-content-center mb-3"
                    style={{
                      width: "75px",
                      height: "75px",
                      borderRadius: "50%",
                      background: `${item.color}15`,
                      color: item.color,
                    }}
                  >
                    {React.cloneElement(item.icon, { size: 35 })}
                  </div>

                  {/* Heading */}
                  <h5 className="fw-bold mb-2">{item.title}</h5>

                  {/* Description */}
                  <p className="text-muted small mb-0">{item.description}</p>

                  {/* Navigation indicator */}
                  <div className="mt-3 text-success">
                    <ArrowRight size={20} />
                  </div>
                </BootstrapCard.Body>
              </BootstrapCard>
            </Col>
          ))}
        </Row>
      </section>
    </Container>
  );
}
