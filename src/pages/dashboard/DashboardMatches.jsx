import React, { useEffect, useState } from "react";
import countryFlags from "../../utils/TeamLogos";
import BreadCrump from "../../components/breadCrump";
import { Row, Col, Card, Badge, Modal } from "react-bootstrap";
import { Table, Form, Button, Container } from "react-bootstrap";
import { toast } from "react-toastify";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);

const matchFormats = [
  "5 Over Match",
  "6 Over Match",
  "8 Over Match",
  "10 Over Match",
  "12 Over Match",
  "14 Over Match",
  "15 Over Match",
];

const initialForm = {
  format: "",
  team1: { name: "", flag: "", score: "" },
  team2: { name: "", flag: "", score: "" },
  winner: "",
  result: "",
  venue: "",
  date: "",
};

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [matchToDelete, setMatchToDelete] = useState(null);
  const [form, setForm] = useState(initialForm);

  const getAuthToken = () => {
    let storedUser = {};

    try {
      storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    } catch (error) {
      console.error("Unable to read stored user:", error);
    }

    return (
      localStorage.getItem("token") ||
      storedUser.token ||
      storedUser.accessToken ||
      ""
    );
  };

  const fetchMatches = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/matches`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to fetch matches.",
        );
      }

      setMatches(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error(err.message || "Unable to load matches.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("team1.")) {
      setForm((prev) => ({
        ...prev,
        team1: {
          ...prev.team1,
          [name.split(".")[1]]: value,
        },
      }));
    } else if (name.startsWith("team2.")) {
      setForm((prev) => ({
        ...prev,
        team2: {
          ...prev.team2,
          [name.split(".")[1]]: value,
        },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleTeamSelect = (teamKey, selectedCountry) => {
    setForm((prev) => ({
      ...prev,
      [teamKey]: {
        ...prev[teamKey],
        name: selectedCountry,
        flag: countryFlags[selectedCountry] || "",
      },
    }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/api/matches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to add match.");
      }

      toast.success("Match created successfully!");
      await fetchMatches();
      resetForm();
    } catch (err) {
      console.error("Add match error:", err);
      toast.error(err.message || "Unable to add match.");
    }
  };

  const handleUpdate = async (id) => {
    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/api/matches/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to update match.",
        );
      }

      toast.success("Match updated successfully!");
      await fetchMatches();
      resetForm();
    } catch (err) {
      console.error("Update match error:", err);
      toast.error(err.message || "Unable to update match.");
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const res = await fetch(`${API_BASE_URL}/api/matches/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to delete match.",
        );
      }

      await fetchMatches();
      toast.success("Match deleted successfully!");
    } catch (err) {
      console.error("Delete match error:", err);
      toast.error(err.message || "Failed to delete match.");
    }
  };

  const confirmDelete = () => {
    const id = matchToDelete?._id;
    setMatchToDelete(null);

    if (id) {
      handleDelete(id);
    }
  };

  const handleEdit = (match) => {
    setForm({
      format: match.format || "",
      team1: {
        name: match.team1?.name || "",
        flag: match.team1?.flag || "",
        score: match.team1?.score ?? "",
      },
      team2: {
        name: match.team2?.name || "",
        flag: match.team2?.flag || "",
        score: match.team2?.score ?? "",
      },
      winner: match.winner || "",
      result: match.result || "",
      venue: match.venue || "",
      date: match.date ? new Date(match.date).toISOString().slice(0, 10) : "",
    });

    setEditingId(match._id);
  };

  const canAddMatch = [
    form.format,
    form.team1.name,
    form.team1.score,
    form.team2.name,
    form.team2.score,
    form.winner,
    form.result,
    form.venue,
    form.date,
  ].every((value) => String(value ?? "").trim());

  return (
    <div>
      <Container className="pt-3">
        <BreadCrump />

        <h3 className="mt-3 mb-3">Matches Management</h3>

        <Card className="match-editor-card mb-4">
          <div className="match-editor-header">
            <div>
              <span className="match-editor-eyebrow">MATCH CENTER</span>
              <h5>{editingId ? "Edit match" : "Add a new match"}</h5>
              <p>
                Add the teams, score, and match details to update the results.
              </p>
            </div>
          </div>

          <Card.Body className="match-editor-body">
            <Form onSubmit={handleSubmit} noValidate>
              <Row className="g-3">
                <Col lg={6}>
                  <section className="match-team-panel">
                    <div className="match-team-panel-heading">
                      <span className="match-team-number">01</span>
                      <div>
                        <h6>Team 1</h6>
                        <p>Select a team or enter a custom name.</p>
                      </div>
                    </div>
                    <Row className="g-3">
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Select
                            className="match-field-control"
                            aria-label="Select team 1"
                            value={
                              Object.prototype.hasOwnProperty.call(
                                countryFlags,
                                form.team1.name,
                              )
                                ? form.team1.name
                                : ""
                            }
                            onChange={(e) =>
                              handleTeamSelect("team1", e.target.value)
                            }
                          >
                            <option value="">Choose team</option>
                            {Object.keys(countryFlags).map((country) => (
                              <option key={country} value={country}>
                                {country}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Control
                            className="match-field-control"
                            aria-label="Team 1 name"
                            placeholder="Enter team name"
                            name="team1.name"
                            value={form.team1.name}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                      <Col xs={12}>
                        <Form.Group>
                          <Form.Control
                            className="match-field-control"
                            aria-label="Team 1 score"
                            placeholder="Enter team 1 score"
                            name="team1.score"
                            value={form.team1.score}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </section>
                </Col>

                <Col lg={6}>
                  <section className="match-team-panel match-team-panel-two">
                    <div className="match-team-panel-heading">
                      <span className="match-team-number">02</span>
                      <div>
                        <h6>Team 2</h6>
                        <p>Select a team or enter a custom name.</p>
                      </div>
                    </div>
                    <Row className="g-3">
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Select
                            className="match-field-control"
                            aria-label="Select team 2"
                            value={
                              Object.prototype.hasOwnProperty.call(
                                countryFlags,
                                form.team2.name,
                              )
                                ? form.team2.name
                                : ""
                            }
                            onChange={(e) =>
                              handleTeamSelect("team2", e.target.value)
                            }
                          >
                            <option value="">Choose team</option>
                            {Object.keys(countryFlags).map((country) => (
                              <option key={country} value={country}>
                                {country}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Control
                            className="match-field-control"
                            aria-label="Team 2 name"
                            placeholder="Enter team name"
                            name="team2.name"
                            value={form.team2.name}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                      <Col xs={12}>
                        <Form.Group>
                          <Form.Control
                            className="match-field-control"
                            aria-label="Team 2 score"
                            placeholder="Enter team 2 score"
                            name="team2.score"
                            value={form.team2.score}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </section>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Control
                      className="match-field-control"
                      aria-label="Winner"
                      placeholder="Enter winner"
                      name="winner"
                      value={form.winner}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Control
                      className="match-field-control"
                      aria-label="Result"
                      placeholder="e.g. Team 1 won by 5 wickets"
                      name="result"
                      value={form.result}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Control
                      className="match-field-control"
                      aria-label="Venue"
                      placeholder="Enter venue"
                      name="venue"
                      value={form.venue}
                      onChange={handleChange}
                    />
                  </Form.Group>
                  <Form.Group>
                    <Form.Select
                      className="match-field-control"
                      name="format"
                      aria-label="Match format"
                      value={form.format}
                      onChange={handleChange}
                    >
                      <option value="">Select match format</option>
                      {matchFormats.map((format) => (
                        <option key={format} value={format}>
                          {format}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Control
                      className="match-field-control"
                      type="date"
                      aria-label="Match date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="match-form-actions">
                {editingId ? (
                  <Button
                    className="match-primary-button"
                    variant="warning"
                    type="button"
                    onClick={() => handleUpdate(editingId)}
                  >
                    Update match
                  </Button>
                ) : (
                  <Button
                    className="match-primary-button"
                    type="submit"
                    variant="success"
                    disabled={!canAddMatch}
                  >
                    Add match
                  </Button>
                )}
                <Button
                  className="match-cancel-button"
                  variant="light"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>

        {loading ? (
          <p className="text-center py-4">Loading matches...</p>
        ) : (
          <Table bordered hover responsive>
            <thead>
              <tr>
                <th>Teams</th>
                <th>Format</th>
                <th>Score</th>
                <th>Winner</th>
                <th>Result</th>
                <th>Venue</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {matches.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    No matches available.
                  </td>
                </tr>
              ) : (
                matches.map((match) => (
                  <tr key={match._id}>
                    <td>
                      {match.team1?.name} vs {match.team2?.name}
                    </td>
                    <td>{match.format}</td>
                    <td>
                      <Badge bg="primary">{match.team1?.score}</Badge> -{" "}
                      <Badge bg="danger">{match.team2?.score}</Badge>
                    </td>
                    <td>{match.winner}</td>
                    <td>{match.result}</td>
                    <td>{match.venue}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="info"
                        className="me-2"
                        onClick={() => handleEdit(match)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setMatchToDelete(match)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        )}
      </Container>

      <Modal
        show={Boolean(matchToDelete)}
        onHide={() => setMatchToDelete(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm deletion</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete the match between{" "}
          {matchToDelete?.team1?.name} and {matchToDelete?.team2?.name}? This
          action cannot be undone.
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMatchToDelete(null)}>
            Cancel
          </Button>

          <Button variant="danger" onClick={confirmDelete}>
            Yes, delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
