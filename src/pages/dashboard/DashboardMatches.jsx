import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import countryFlags from "../../utils/TeamLogos";
import BreadCrump from "../../components/breadCrump";
import { ArrowLeft } from "react-bootstrap-icons";
import { Row, Col, Card, Badge, Modal } from "react-bootstrap";
import { Table, Form, Button, Container } from "react-bootstrap";
import { toast } from "react-toastify";
import { TeamPageButton } from "../../styles/teams.style";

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
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [matchToDelete, setMatchToDelete] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const DEFAULT_TEAM_ICON = "🏏";

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  };

  const user = getStoredUser();

  const isSuperAdmin =
    user.isSuperAdmin === true ||
    ["superadmin", "super_admin", "super admin"].includes(
      String(user.role || user.userRole || "").toLowerCase(),
    );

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

  const fetchMatches = async (signal) => {
    const maxAttempts = 3;
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/matches`, {
          method: "GET",
          signal,
          headers: {
            Accept: "application/json",
          },
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          const error = new Error(
            data.message ||
              data.error ||
              `Failed to fetch matches (${res.status})`,
          );

          // Retry temporary server errors, but not ordinary client errors.
          if (res.status < 500 && res.status !== 429) {
            throw Object.assign(error, { noRetry: true });
          }

          throw error;
        }

        setMatches(Array.isArray(data.data) ? data.data : []);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;

        lastError = error;

        if (error.noRetry || attempt === maxAttempts) {
          break;
        }

        console.warn(
          `Fetching matches failed. Retrying (${attempt}/${maxAttempts})...`,
          error.message,
        );

        await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
      }
    }

    if (!signal?.aborted) {
      console.error("Failed to fetch matches after retries:", lastError);
      toast.error(lastError?.message || "Unable to load matches.");
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchMatches(controller.signal).finally(() => {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    });

    return () => {
      controller.abort();
    };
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

  const handleTeamSelect = (teamKey, selectedTeam) => {
    setForm((prev) => ({
      ...prev,
      [teamKey]: {
        ...prev[teamKey],
        name: selectedTeam,
        flag: countryFlags[selectedTeam] || "",
      },
    }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;
    // if (!isSuperAdmin) {
    //   toast.error("Only superadmins can manage matches.");
    //   return;
    // }
    try {
      setSubmitting(true);

      const token = getAuthToken();

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }
      const matchPayload = {
        ...form,
        team1: {
          ...form.team1,
          flag: form.team1.flag || DEFAULT_TEAM_ICON,
        },
        team2: {
          ...form.team2,
          flag: form.team2.flag || DEFAULT_TEAM_ICON,
        },
      };
      const response = await fetch(`${API_BASE_URL}/api/matches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(matchPayload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.error("Backend create match response:", data);

        const validationMessage = data.errors
          ?.map((err) => `${err.field}: ${err.message}`)
          .join("\n");

        throw new Error(
          validationMessage ||
            data.message ||
            data.error ||
            "Failed to create match.",
        );
      }

      resetForm();

      const updatedMatches = await fetchMatches();

      toast.success(
        `Match added successfully! Total matches: ${
          updatedMatches?.length ?? matches.length + 1
        }`,
      );
    } catch (error) {
      console.error("Create match error:", error);
      toast.error(error.message || "Unable to create match.");
    } finally {
      setSubmitting(false);
    }
  };

  // const handleUpdate = async (id) => {
  //   if (!isSuperAdmin) {
  //     toast.error("Only superadmins can manage matches.");
  //     return;
  //   }
  //   try {
  //     const token = getAuthToken();

  //     if (!token) {
  //       throw new Error("Authentication token not found. Please log in again.");
  //     }

  //     const res = await fetch(`${API_BASE_URL}/api/matches/${id}`, {
  //       method: "PUT",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify(form),
  //     });

  //     const data = await res.json().catch(() => ({}));

  //     if (!res.ok) {
  //       throw new Error(
  //         data.message || data.error || "Failed to update match.",
  //       );
  //     }

  //     toast.success("Match updated successfully!");
  //     await fetchMatches();
  //     resetForm();
  //   } catch (err) {
  //     console.error("Update match error:", err);
  //     toast.error(err.message || "Unable to update match.");
  //   }
  // };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) {
      toast.error("Only superadmins can manage matches.");
      return;
    }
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
    if (!isSuperAdmin) {
      toast.error("Only superadmins can manage matches.");
      return;
    }
    setForm({
      format: match.format || "",
      team1: {
        name: match.team1?.name || "",
        flag: match.team1?.flag || DEFAULT_TEAM_ICON,
        score: match.team1?.score ?? "",
      },
      team2: {
        name: match.team2?.name || "",
        flag: match.team2?.flag || DEFAULT_TEAM_ICON,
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

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3 mb-3">
          <h3 className="mb-0">Matches Management</h3>
          <TeamPageButton
            variant="outline-secondary"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="me-2" />
            Back to Dashboard
          </TeamPageButton>
        </div>
        <Card className="match-editor-card mb-4">
          <div className="match-editor-header">
            <div>
              <span className="match-editor-eyebrow">MATCH CENTER</span>
              <h5>{editingId ? "Edit match" : "Match information"}</h5>
              {!isSuperAdmin && <Badge bg="secondary">View only</Badge>}{" "}
              <p>
                Add the teams, score, and match details to update the results.
              </p>
            </div>
          </div>

          <Card.Body className="match-editor-body">
            <Form onSubmit={handleSubmit} noValidate>
              {/* <fieldset
                disabled={!isSuperAdmin}
                style={{
                  border: "none",
                  padding: 0,
                  margin: 0,
                  minWidth: 0,
                  opacity: isSuperAdmin ? 1 : 0.75,
                }}
              > */}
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
                <Button
                  className="match-primary-button"
                  type="submit"
                  variant="success"
                  disabled={submitting || !canAddMatch}
                >
                  {submitting ? "Adding..." : "Add match"}
                </Button>
                <Button
                  className="match-cancel-button"
                  variant="light"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
              {/* </fieldset> */}
            </Form>
          </Card.Body>
        </Card>

        {loading ? (
          <p className="text-center py-4">Loading matches...</p>
        ) : (
          <Table bordered hover responsive className="align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: "90px" }}>Match No.</th>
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
                  <td
                    colSpan={isSuperAdmin ? 8 : 7}
                    className="text-center py-4"
                  >
                    No matches available.
                  </td>
                </tr>
              ) : (
                matches.map((match, index) => (
                  <tr key={match._id}>
                    <td>
                      <Badge bg="dark" className="px-3 py-2">
                        Match {index + 1}
                      </Badge>
                    </td>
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
                        disabled={!isSuperAdmin}
                        onClick={() => handleEdit(match)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        disabled={!isSuperAdmin}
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
