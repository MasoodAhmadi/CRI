import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Form, Button, Modal, Spinner, Badge } from "react-bootstrap";
import { ArrowClockwise } from "react-bootstrap-icons";
import { PlusCircleFill, TrophyFill } from "react-bootstrap-icons";
import { PencilSquare, Trash } from "react-bootstrap-icons";
import { ArrowLeft, PeopleFill } from "react-bootstrap-icons";
import { toast } from "react-toastify";

import BreadCrump from "../../components/breadCrump";

import { TeamPage, TeamHeader } from "../../styles/teams.style";
import { TeamActionButton } from "../../styles/teams.style";
import { TeamPageButton, TeamTitle } from "../../styles/teams.style";
import { TeamInfo, TeamActions } from "../../styles/teams.style";
import { TeamFormGrid } from "../../styles/teams.style";
import { TeamList, TeamItem } from "../../styles/teams.style";
import { TeamCardHeader, EmptyState } from "../../styles/teams.style";
import { TeamSubtitle, TeamCard } from "../../styles/teams.style";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getErrorMessage = (data, fallback) => data?.message || fallback;

// GET requests can safely be retried.
const fetchWithRetry = async (url, options = {}, attempts = 3) => {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt++) {
    if (options.signal?.aborted) {
      throw new DOMException("Request aborted", "AbortError");
    }

    try {
      const response = await fetch(url, {
        ...options,
        method: "GET",
        headers: {
          Accept: "application/json",
          ...options.headers,
        },
        cache: "no-store",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error = new Error(
          getErrorMessage(data, `Request failed (${response.status})`),
        );

        if (response.status < 500) {
          throw error;
        }

        lastError = error;
      } else {
        return data;
      }
    } catch (error) {
      if (options.signal?.aborted || error.name === "AbortError") {
        throw error;
      }

      if (error.message.includes("Request failed (4")) {
        throw error;
      }

      lastError = error;
    }

    if (attempt < attempts - 1) {
      await sleep(1000 * (attempt + 1));
    }
  }

  throw lastError || new Error("Unable to load tournaments.");
};

// Read authentication information from the existing login session.
const getAuthInfo = () => {
  try {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const token =
      storedUser.token ||
      storedUser.accessToken ||
      localStorage.getItem("token") ||
      "";

    let role = storedUser.role || storedUser.user?.role || "";

    // If role is not stored separately, read it from the JWT.
    if (!role && token) {
      try {
        const payload = token.split(".")[1];
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

        const decoded = JSON.parse(window.atob(normalized));

        role = decoded.role || "";
      } catch {
        role = "";
      }
    }

    return { token, role };
  } catch {
    return {
      token: localStorage.getItem("token") || "",
      role: "",
    };
  }
};

const initialTeamForm = {
  teamName: "",
  captainName: "",
  captainEmail: "",
  captainPhone: "",
};

export default function TeamManagement() {
  const navigate = useNavigate();

  const [auth] = useState(getAuthInfo);

  const isSuperAdmin = String(auth.role).toLowerCase() === "superadmin";

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialTeamForm);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [editForm, setEditForm] = useState(initialTeamForm);
  const [teamToDelete, setTeamToDelete] = useState(null);

  const [teamFilter, setTeamFilter] = useState("All");

  const selectedEvent = events.find((event) => event._id === selectedEventId);

  const teams = selectedEvent?.teamRegistrations || [];

  const loadEvents = useCallback(async (signal) => {
    if (!API_BASE_URL) {
      setError("Backend URL is not configured.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await fetchWithRetry(`${API_BASE_URL}/api/events`, {
        signal,
      });

      const eventData = Array.isArray(result) ? result : result.data;

      if (!Array.isArray(eventData)) {
        throw new Error("Invalid events API response.");
      }

      const tournaments = eventData
        .filter((event) => event.eventType === "tournament")
        .sort((a, b) => {
          const order = {
            upcoming: 1,
            ongoing: 2,
            completed: 3,
          };

          const statusA = String(a.status || "").toLowerCase();
          const statusB = String(b.status || "").toLowerCase();

          const priorityA = order[statusA] ?? 4;
          const priorityB = order[statusB] ?? 4;

          // Sort by tournament status first.
          if (priorityA !== priorityB) {
            return priorityA - priorityB;
          }

          const dateA = new Date(a.date || 0).getTime();
          const dateB = new Date(b.date || 0).getTime();

          // Upcoming: nearest date first.
          if (statusA === "upcoming") {
            return dateA - dateB;
          }

          // Ongoing: latest date first.
          if (statusA === "ongoing") {
            return dateB - dateA;
          }

          // Completed: most recently completed/date first.
          return dateB - dateA;
        });

      if (!signal?.aborted) {
        setEvents(tournaments);

        setSelectedEventId((currentId) => {
          if (
            currentId &&
            tournaments.some((event) => event._id === currentId)
          ) {
            return currentId;
          }

          return tournaments[0]?._id || "";
        });
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal?.aborted) {
        console.error("Load tournaments error:", err);
        setError(err.message || "Unable to load tournaments.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadEvents(controller.signal);

    return () => controller.abort();
  }, [loadEvents]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CREATE TEAM
  const handleCreateTeam = async (e) => {
    e.preventDefault();

    if (!selectedEventId) {
      toast.error("Please select a tournament.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/api/events/${selectedEventId}/register/team`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(form),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Failed to register team."));
      }

      toast.success(data.message || "Team registered successfully.");

      setForm(initialTeamForm);

      await loadEvents();
    } catch (err) {
      console.error("Create team error:", err);
      toast.error(err.message || "Failed to register team.");
    } finally {
      setSaving(false);
    }
  };

  // OPEN EDIT MODAL
  const openEditModal = (team) => {
    if (!isSuperAdmin) return;

    setEditingTeamId(team._id);

    setEditForm({
      teamName: team.teamName || "",
      captainName: team.captainName || "",
      captainEmail: team.captainEmail || "",
      captainPhone: team.captainPhone || "",
    });

    setShowEditModal(true);
  };

  // UPDATE TEAM
  const handleUpdateTeam = async (e) => {
    e.preventDefault();

    if (!isSuperAdmin || !auth.token) {
      toast.error("Superadmin authentication is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/api/events/${selectedEventId}/teams/${editingTeamId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify(editForm),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Failed to update team."));
      }

      toast.success(data.message || "Team updated successfully.");

      setShowEditModal(false);
      setEditingTeamId(null);

      await loadEvents();
    } catch (err) {
      console.error("Update team error:", err);
      toast.error(err.message || "Failed to update team.");
    } finally {
      setSaving(false);
    }
  };

  const handleTeamStatusChange = async (team, status) => {
    if (!isSuperAdmin || !auth.token) {
      toast.error("Superadmin authentication is required.", {
        position: "bottom-left",
        autoClose: 3000,
      });
      return;
    }

    if (team.status === status) return;

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/api/events/${selectedEventId}/teams/${team._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update team status.");
      }

      await loadEvents();

      toast.success(
        status === "Approved"
          ? "Team approved successfully!"
          : "Team rejected successfully!",
        {
          position: "bottom-left",
          autoClose: 3000,
        },
      );
    } catch (error) {
      console.error("Team status update error:", error);

      toast.error(error.message || "Failed to update team status.", {
        position: "bottom-left",
        autoClose: 3000,
      });
    } finally {
      setSaving(false);
    }
  };

  // DELETE TEAM
  const handleDeleteTeam = async (team) => {
    if (!isSuperAdmin || !auth.token) {
      toast.error("Superadmin authentication is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/api/events/${selectedEventId}/teams/${team._id}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Failed to delete team."));
      }

      toast.success(data.message || "Team deleted successfully.");

      await loadEvents();
    } catch (err) {
      console.error("Delete team error:", err);
      toast.error(err.message || "Failed to delete team.");
    } finally {
      setSaving(false);
    }
  };

  const closeDeleteModal = () => setTeamToDelete(null);

  const confirmDeleteTeam = () => {
    const team = teamToDelete;
    closeDeleteModal();

    if (team) {
      handleDeleteTeam(team);
    }
  };

  const filteredTeams = teams.filter((team) => {
    if (teamFilter === "All") return true;

    return (
      String(team.status || "Pending").toLowerCase() ===
      teamFilter.toLowerCase()
    );
  });

  const approvedCount = teams.filter(
    (team) => team.status === "Approved",
  ).length;
  return (
    <TeamPage fluid className="py-3">
      <BreadCrump />

      <TeamHeader>
        <div>
          <TeamTitle>
            <PeopleFill className="me-2" />
            Team Management
          </TeamTitle>

          <TeamSubtitle>
            Register and manage teams participating in your tournaments.
          </TeamSubtitle>
        </div>

        <TeamPageButton
          variant="outline-secondary"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft className="me-2" />
          Back to Dashboard
        </TeamPageButton>
      </TeamHeader>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
          <p className="text-muted mt-3">Loading tournaments...</p>
        </div>
      ) : error ? (
        <EmptyState>
          <p className="text-danger mb-3">{error}</p>
          <Button variant="outline-success" onClick={() => loadEvents()}>
            <ArrowClockwise className="me-2" />
            Try Again
          </Button>
        </EmptyState>
      ) : events.length === 0 ? (
        <EmptyState>
          <TrophyFill size={42} className="mb-3 text-warning" />
          <h5>No tournaments available</h5>
          <p className="text-muted">
            Create a tournament first before registering teams.
          </p>
        </EmptyState>
      ) : (
        <>
          <TeamCard className="mb-4">
            <TeamCardHeader>
              <h5 className="mb-0">Select Tournament</h5>
            </TeamCardHeader>

            <Form.Select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              disabled={saving}
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.title} (
                  {event.status
                    ? event.status.charAt(0).toUpperCase() +
                      event.status.slice(1)
                    : "Unknown"}
                  )
                </option>
              ))}
            </Form.Select>

            {selectedEvent && (
              <small className="text-muted mt-2">
                {selectedEvent.location?.city || ""}
                {selectedEvent.date
                  ? ` · ${new Date(selectedEvent.date).toLocaleDateString()}`
                  : ""}
              </small>
            )}
          </TeamCard>

          <Row className="g-4">
            <Col lg={5}>
              <TeamCard>
                <TeamCardHeader>
                  <h5 className="mb-0">
                    <PlusCircleFill className="me-2 text-success" />
                    Register New Team
                  </h5>
                </TeamCardHeader>

                <Form onSubmit={handleCreateTeam}>
                  <TeamFormGrid>
                    <Form.Group>
                      <Form.Label>Team Name</Form.Label>
                      <Form.Control
                        name="teamName"
                        value={form.teamName}
                        onChange={handleChange}
                        placeholder="Enter team name"
                        required
                      />
                    </Form.Group>

                    <Form.Group>
                      <Form.Label>Captain Name</Form.Label>
                      <Form.Control
                        name="captainName"
                        value={form.captainName}
                        onChange={handleChange}
                        placeholder="Enter captain name"
                        required
                      />
                    </Form.Group>

                    <Form.Group>
                      <Form.Label>Captain Email</Form.Label>
                      <Form.Control
                        type="email"
                        name="captainEmail"
                        value={form.captainEmail}
                        onChange={handleChange}
                        placeholder="Enter captain email"
                        required
                      />
                    </Form.Group>

                    <Form.Group>
                      <Form.Label>Captain Phone</Form.Label>
                      <Form.Control
                        type="tel"
                        name="captainPhone"
                        value={form.captainPhone}
                        onChange={handleChange}
                        placeholder="Enter captain phone"
                        required
                      />
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="success"
                      className="w-100"
                      disabled={saving || !selectedEventId}
                    >
                      {saving ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Saving...
                        </>
                      ) : (
                        "Register Team"
                      )}
                    </Button>
                  </TeamFormGrid>
                </Form>
              </TeamCard>
            </Col>

            <Col lg={7}>
              <TeamCard>
                <TeamCardHeader>
                  <div>
                    <h5 className="mb-1">Registered Teams</h5>
                    <small className="text-muted">
                      {teams.length} registered · {approvedCount} approved
                    </small>
                  </div>

                  <div className="d-flex gap-2 align-items-center">
                    <Form.Select
                      size="sm"
                      value={teamFilter}
                      onChange={(e) => setTeamFilter(e.target.value)}
                      style={{ width: "125px" }}
                    >
                      <option value="All">All Teams</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </Form.Select>

                    <Button
                      size="sm"
                      variant="outline-success"
                      onClick={() => loadEvents()}
                      disabled={saving}
                    >
                      <ArrowClockwise />
                    </Button>
                  </div>
                </TeamCardHeader>

                {!isSuperAdmin && (
                  <div className="alert alert-info py-2">
                    You can view teams, but only superadmins can edit or delete
                    them.
                  </div>
                )}

                {teams.length === 0 ? (
                  <EmptyState>
                    <PeopleFill size={36} className="mb-2 text-muted" />
                    <p className="mb-0">
                      No teams have registered for this tournament yet.
                    </p>
                  </EmptyState>
                ) : (
                  <TeamList>
                    {filteredTeams.length === 0 ? (
                      <EmptyState>
                        <PeopleFill size={36} className="mb-2 text-muted" />
                        <p className="mb-0">
                          No{" "}
                          {teamFilter === "All"
                            ? ""
                            : teamFilter.toLowerCase() + " "}
                          teams found.
                        </p>
                      </EmptyState>
                    ) : (
                      <TeamList>
                        {filteredTeams.map((team) => (
                          <TeamItem key={team._id}>
                            <TeamInfo>
                              <h6>{team.teamName}</h6>
                              <p>Captain: {team.captainName}</p>
                              <p>{team.captainEmail}</p>
                              <p>{team.captainPhone}</p>

                              <div className="mt-2">
                                <Badge
                                  bg={
                                    team.status === "Approved"
                                      ? "success"
                                      : team.status === "Rejected"
                                        ? "danger"
                                        : "warning"
                                  }
                                  text={
                                    team.status === "Pending"
                                      ? "dark"
                                      : undefined
                                  }
                                >
                                  {team.status || "Pending"}
                                </Badge>
                              </div>
                            </TeamInfo>

                            {isSuperAdmin && (
                              <TeamActions>
                                {team.status !== "Approved" && (
                                  <Button
                                    size="sm"
                                    variant="success"
                                    onClick={() =>
                                      handleTeamStatusChange(team, "Approved")
                                    }
                                    disabled={saving}
                                  >
                                    Approve
                                  </Button>
                                )}

                                {team.status !== "Rejected" && (
                                  <Button
                                    size="sm"
                                    variant="outline-danger"
                                    onClick={() =>
                                      handleTeamStatusChange(team, "Rejected")
                                    }
                                    disabled={saving}
                                  >
                                    Reject
                                  </Button>
                                )}

                                <TeamActionButton
                                  variant="outline-primary"
                                  title="Edit team"
                                  onClick={() => openEditModal(team)}
                                  disabled={saving}
                                >
                                  <PencilSquare />
                                </TeamActionButton>

                                <TeamActionButton
                                  variant="outline-danger"
                                  title="Delete team"
                                  onClick={() => setTeamToDelete(team)}
                                  disabled={saving}
                                >
                                  <Trash />
                                </TeamActionButton>
                              </TeamActions>
                            )}
                          </TeamItem>
                        ))}
                      </TeamList>
                    )}
                  </TeamList>
                )}
              </TeamCard>
            </Col>
          </Row>
        </>
      )}

      {/* EDIT TEAM MODAL */}
      <Modal
        show={showEditModal}
        onHide={() => {
          setShowEditModal(false);
          setEditingTeamId(null);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Team</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form onSubmit={handleUpdateTeam}>
            <TeamFormGrid>
              <Form.Group>
                <Form.Label>Team Name</Form.Label>
                <Form.Control
                  name="teamName"
                  value={editForm.teamName}
                  onChange={handleEditChange}
                  required
                />
              </Form.Group>

              <Form.Group>
                <Form.Label>Captain Name</Form.Label>
                <Form.Control
                  name="captainName"
                  value={editForm.captainName}
                  onChange={handleEditChange}
                  required
                />
              </Form.Group>

              <Form.Group>
                <Form.Label>Captain Email</Form.Label>
                <Form.Control
                  type="email"
                  name="captainEmail"
                  value={editForm.captainEmail}
                  onChange={handleEditChange}
                  required
                />
              </Form.Group>

              <Form.Group>
                <Form.Label>Captain Phone</Form.Label>
                <Form.Control
                  type="tel"
                  name="captainPhone"
                  value={editForm.captainPhone}
                  onChange={handleEditChange}
                  required
                />
              </Form.Group>

              <Button type="submit" variant="success" disabled={saving}>
                {saving ? "Updating..." : "Update Team"}
              </Button>
            </TeamFormGrid>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={Boolean(teamToDelete)} onHide={closeDeleteModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete "{teamToDelete?.teamName}"? This
          action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDeleteModal}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeleteTeam}>
            Yes, delete
          </Button>
        </Modal.Footer>
      </Modal>
    </TeamPage>
  );
}
