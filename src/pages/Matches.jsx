import TeamLogos from "../utils/TeamLogos";
import React, { useEffect, useState } from "react";
import PaginationComponent from "../components/pagination";
import { TrophyFill } from "react-bootstrap-icons";
import { Card, Container, Row, Col, Badge, Spinner } from "react-bootstrap";
import TeamLogo from "../components/teamLogo";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const fetchMatches = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/matches`);
      const data = await res.json();

      if (res.ok) {
        setMatches(data.data);
      } else {
        console.error("Failed to fetch matches:", data);
      }
    } catch (err) {
      console.error("Error fetching matches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const afghanistanWins = matches.filter(
    (match) => match.winner === "Afghanistan",
  ).length;

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedMatches = matches.slice(startIndex, startIndex + pageSize);

  return (
    <div style={{ background: "#f5f7fb", minHeight: "100vh" }}>
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">Cricket Match History</h2>

            <p className="text-muted mb-0">
              Tampere Afghanistan cricket team journey through the years - wins,
              losses, and unforgettable moments!
            </p>
          </div>

          <div className="d-flex gap-3 flex-wrap">
            <Badge bg="dark" className="px-3 py-2 fs-6">
              Total Matches: {matches.length}
            </Badge>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
          </div>
        ) : (
          <>
            <Row>
              {paginatedMatches.map((match) => {
                const winner = String(match.winner || "")
                  .trim()
                  .toLowerCase();
                const team1Name = String(match.team1?.name || "").trim();
                const team2Name = String(match.team2?.name || "").trim();
                const team1Won =
                  Boolean(team1Name) && winner === team1Name.toLowerCase();
                const team2Won =
                  Boolean(team2Name) && winner === team2Name.toLowerCase();

                return (
                  <Col lg={4} md={6} className="mb-4" key={match._id}>
                    <Card className="home-match-card h-100">
                      <Card.Header className="home-match-card-header d-flex justify-content-between align-items-center">
                        <strong>{match.format}</strong>

                        <Badge bg="light" text="dark">
                          {match.date}
                        </Badge>
                      </Card.Header>

                      <Card.Body className="p-4">
                        {/* Teams */}
                        <Row className="align-items-center text-center mb-4">
                          <Col>
                            <TeamLogo teamName={team1Name} />

                            <h6 className="fw-bold mt-2">
                              {team1Won && (
                                <TrophyFill
                                  className="match-winner-icon me-1"
                                  role="img"
                                  aria-label={`${team1Name} winner`}
                                />
                              )}
                              {match.team1.name}
                            </h6>

                            <Badge
                              bg={
                                team1Won
                                  ? "success"
                                  : team2Won
                                    ? "secondary"
                                    : "primary"
                              }
                              className="px-3 py-2"
                            >
                              {match.team1.score}
                            </Badge>
                          </Col>

                          <Col xs="auto">
                            <div
                              className="fw-bold text-muted"
                              style={{ fontSize: "20px" }}
                            >
                              VS
                            </div>
                          </Col>

                          <Col>
                            <TeamLogo teamName={match.team2.name} />

                            <h6 className="fw-bold mt-2">
                              {team2Won && (
                                <TrophyFill
                                  className="match-winner-icon me-1"
                                  role="img"
                                  aria-label={`${team2Name} winner`}
                                />
                              )}
                              {match.team2.name}
                            </h6>

                            <Badge
                              bg={
                                team2Won
                                  ? "success"
                                  : team1Won
                                    ? "secondary"
                                    : "danger"
                              }
                              className="px-3 py-2"
                            >
                              {match.team2.score}
                            </Badge>
                          </Col>
                        </Row>
                        <div className="match-history-result p-3 rounded text-center">
                          <h6 className="fw-bold text-success mb-2">
                            Winner: {match.winner}
                          </h6>

                          <p className="mb-1 fw-semibold">{match.result}</p>

                          <small className="text-muted">
                            Venue: {match.venue}
                          </small>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>

            <div className="mt-4">
              <PaginationComponent
                itemsCount={matches.length}
                pageSize={pageSize}
                currentPage={currentPage}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
