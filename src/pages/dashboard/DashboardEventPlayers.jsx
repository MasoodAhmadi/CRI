import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Card,
  Table,
  Form,
  Row,
  Col,
  Badge,
  Modal,
  Button,
  Image,
} from "react-bootstrap";
import { ArrowLeft } from "react-bootstrap-icons";

import BreadCrump from "../../components/breadCrump";
import PaginationComponent from "../../components/pagination";
import useWindowSize from "../../utils/useWindowsSize";
import { TeamPageButton } from "../../styles/teams.style";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);
const PAGE_SIZE = 10;

export default function DashboardEventPlayers() {
  const navigate = useNavigate();
  const params = useParams();

  const id = params.id || params.eventId || params.tournamentId;
  const size = useWindowSize();

  const [event, setEvent] = useState(null);
  const [players, setPlayers] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingPlayerId, setUpdatingPlayerId] = useState(null);
  const [deletingPlayerId, setDeletingPlayerId] = useState(null);
  const [zoomedPhoto, setZoomedPhoto] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const fetchWithRetry = async (url, options = {}, retries = 3) => {
    let lastError;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, options);

        // Retry temporary server errors
        if (response.status >= 500 && attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          continue;
        }

        return response;
      } catch (error) {
        lastError = error;

        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    throw lastError || new Error("Failed to fetch after multiple attempts.");
  };

  // CHECK AUTHENTICATION
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    let token = localStorage.getItem("token");

    try {
      const user = JSON.parse(storedUser || "{}");

      token = token || user.token || "";

      if (!storedUser || !token) {
        navigate("/notFound");
        return;
      }

      setIsSuperAdmin(
        String(user.role || user.user?.role || "").toLowerCase() ===
          "superadmin",
      );
    } catch (error) {
      console.error("Authentication error:", error);

      localStorage.removeItem("user");
      localStorage.removeItem("token");

      navigate("/notFound");
    }
  }, [navigate]);

  // FETCH EVENT AND REGISTERED PLAYERS
  // FETCH ALL TOURNAMENTS AND THEIR REGISTERED PLAYERS
  useEffect(() => {
    const controller = new AbortController();

    const fetchEventPlayers = async () => {
      try {
        setIsLoading(true);
        setError("");

        const token =
          localStorage.getItem("token") ||
          JSON.parse(localStorage.getItem("user") || "{}").token ||
          "";

        const response = await fetchWithRetry(`${API_BASE_URL}/api/events`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          signal: controller.signal,
          cache: "no-store",
        });

        const result = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to fetch tournament players.",
          );
        }

        // Your getEvents controller currently returns an array directly.
        const events = Array.isArray(result)
          ? result
          : result.data?.events || result.data || [];

        const tournaments = events.filter(
          (event) => event.eventType === "tournament",
        );

        // Combine all tournament player registrations.
        const allPlayers = tournaments.flatMap((event) =>
          (event.playerRegistrations || []).map((player) => ({
            ...player,
            tournamentId: event._id,
            tournamentTitle: event.title,
            tournamentYear: event.year,
          })),
        );

        if (controller.signal.aborted) return;

        setEvent(tournaments);
        setPlayers(allPlayers);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Event players fetching error:", error);

        if (!controller.signal.aborted) {
          setError(error.message || "Unable to load tournament players.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchEventPlayers();

    return () => controller.abort();
  }, []);

  // SEARCH
  const handleSearch = (e) => {
    setSearchInputValue(e.target.value);
    setCurrentPage(1);
  };
  // UPDATE PLAYER REGISTRATION STATUS
  const handleStatusChange = async (player, newStatus) => {
    if (!isSuperAdmin) return;

    try {
      setUpdatingPlayerId(player._id);

      const token =
        localStorage.getItem("token") ||
        JSON.parse(localStorage.getItem("user") || "{}").token ||
        "";

      const response = await fetchWithRetry(
        `${API_BASE_URL}/api/events/${player.tournamentId}/players/${player._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Failed to update player status.");
      }

      // Update the player immediately in the table.
      setPlayers((previousPlayers) =>
        previousPlayers.map((item) =>
          item._id === player._id && item.tournamentId === player.tournamentId
            ? { ...item, status: newStatus }
            : item,
        ),
      );
    } catch (error) {
      console.error("Player status update error:", error);
      setError(error.message || "Unable to update player status.");
    } finally {
      setUpdatingPlayerId(null);
    }
  };

  const confirmDeletePlayer = (player) => {
    setSelectedPlayer(player);
    setShowDeleteModal(true);
  };

  const handleDeletePlayer = async () => {
    if (!isSuperAdmin || !selectedPlayer) return;

    const player = selectedPlayer;
    const playerKey = `${player.tournamentId}-${player._id}`;

    try {
      setDeletingPlayerId(playerKey);
      setError("");

      const token =
        localStorage.getItem("token") ||
        JSON.parse(localStorage.getItem("user") || "{}").token ||
        "";

      const response = await fetchWithRetry(
        `${API_BASE_URL}/api/events/${player.tournamentId}/players/${player._id}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Failed to delete player.");
      }

      setPlayers((previousPlayers) =>
        previousPlayers.filter(
          (item) =>
            !(
              item._id === player._id &&
              item.tournamentId === player.tournamentId
            ),
        ),
      );

      setShowDeleteModal(false);
      setSelectedPlayer(null);
    } catch (error) {
      console.error("Delete player error:", error);
      setError(error.message || "Unable to delete player.");
    } finally {
      setDeletingPlayerId(null);
    }
  };

  const filteredPlayers = players.filter((player) => {
    const search = searchInputValue.toLowerCase().trim();

    return (
      player.name?.toLowerCase().includes(search) ||
      player.city?.toLowerCase().includes(search) ||
      player.email?.toLowerCase().includes(search) ||
      player.phone?.toLowerCase().includes(search) ||
      player.role?.toLowerCase().includes(search)
    );
  });

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / PAGE_SIZE));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedPlayers = filteredPlayers.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE,
  );

  // STATUS BADGE
  const getStatusBadge = (status) => {
    const normalizedStatus = (status || "Pending").toLowerCase();

    let variant = "warning";

    if (normalizedStatus === "approved") {
      variant = "success";
    } else if (normalizedStatus === "rejected") {
      variant = "danger";
    }

    return (
      <Badge bg={variant} text={variant === "warning" ? "dark" : undefined}>
        {status || "Pending"}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" />
          <p className="fw-semibold text-muted">
            Loading tournament players...
          </p>
        </div>
      </div>
    );
  }

  return (
    <Container className="pt-3">
      <BreadCrump />

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1>Tournament Players</h1>
          {/* <h5 className="text-muted">{event?.title || "Tournament"}</h5> */}
          {/* <p className="mb-0">
            {filteredPlayers.length}{" "}
            {filteredPlayers.length === 1 ? "player" : "players"} found
          </p> */}
        </div>

        <div className="d-flex align-items-center gap-3 flex-wrap">
          <Badge bg={isSuperAdmin ? "success" : "secondary"}>
            {isSuperAdmin ? "Superadmin" : "Normal User"}
          </Badge>

          <TeamPageButton
            variant="outline-secondary"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="me-2" />
            Back to Dashboard
          </TeamPageButton>
        </div>
      </div>

      {/* TOURNAMENT INFORMATION */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            {/* <Col md={3}>
              <strong>Total Tournaments</strong>
              <h4>{event?.length || 0}</h4>
            </Col> */}

            <Col md={3}>
              <strong>Total Players</strong>
              <h4>{players.length}</h4>
            </Col>

            <Col md={3}>
              <strong>Pending</strong>
              <h4 className="text-warning">
                {players.filter((p) => p.status === "Pending").length}
              </h4>
            </Col>

            <Col md={3}>
              <strong>Approved</strong>
              <h4 className="text-success">
                {players.filter((p) => p.status === "Approved").length}
              </h4>
            </Col>

            <Col md={3}>
              <strong>Rejected</strong>
              <h4 className="text-danger">
                {players.filter((p) => p.status === "Rejected").length}
              </h4>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ERROR */}
      {error && <div className="alert alert-danger">{error}</div>}

      {/* SEARCH */}
      <Row className="my-3">
        <Col md={12}>
          <Form.Control
            type="text"
            placeholder="Search by name, email, phone, city or role"
            value={searchInputValue}
            onChange={handleSearch}
          />
        </Col>
      </Row>

      {/* PAGINATION */}
      <div className="d-flex justify-content-center my-3">
        <PaginationComponent
          itemsCount={filteredPlayers.length}
          onPageChange={setCurrentPage}
          currentPage={safeCurrentPage}
          pageSize={PAGE_SIZE}
        />
      </div>

      {/* PLAYERS TABLE */}
      <Table
        striped
        hover
        responsive="md"
        size="sm"
        style={{
          fontSize: size.width < 786 ? "10px" : "inherit",
          verticalAlign: "middle",
        }}
      >
        <thead>
          <tr>
            <th>Photo</th>
            <th>Name</th>
            {/* <th>Email</th> */}
            <th>Phone</th>
            <th>City</th>
            <th>Role</th>
            <th>Jersey</th>
            <th>Status</th>

            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedPlayers.map((player, index) => (
            <tr key={`${player._id || index}`}>
              <td>
                {player.photo ? (
                  <Image
                    src={player.photo}
                    alt={player.name || "Player"}
                    roundedCircle
                    loading="lazy"
                    onClick={() => setZoomedPhoto(player.photo)}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    style={{
                      width: "45px",
                      height: "45px",
                      objectFit: "cover",
                      cursor: "zoom-in",
                    }}
                  />
                ) : (
                  <div
                    className="d-flex justify-content-center align-items-center rounded-circle bg-light text-secondary"
                    style={{
                      width: "45px",
                      height: "45px",
                      fontSize: "22px",
                    }}
                  >
                    <i className="bi bi-person-fill"></i>
                  </div>
                )}
              </td>
              <td className="fw-semibold">{player.name || "-"}</td>
              {/* <td>{player.email || "-"}</td> */}
              <td>{player.phone || "-"}</td>
              <td>{player.city || "-"}</td>
              <td>{player.role || "-"}</td>
              <td>{player.jerseyNumber ?? "-"}</td>
              <td>{getStatusBadge(player.status)}</td>
              <td>
                {isSuperAdmin ? (
                  <Form.Select
                    size="sm"
                    value={player.status || "Pending"}
                    disabled={updatingPlayerId === player._id}
                    onChange={(e) => handleStatusChange(player, e.target.value)}
                    style={{
                      minWidth: "115px",
                      fontWeight: "600",
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>
                ) : (
                  getStatusBadge(player.status)
                )}
              </td>

              <td>
                {isSuperAdmin && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => confirmDeletePlayer(player)}
                  >
                    Delete
                  </Button>
                )}
              </td>
            </tr>
          ))}

          {paginatedPlayers.length === 0 && (
            <tr>
              <td colSpan={8} className="text-center py-4">
                No tournament players found.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* IMAGE ZOOM MODAL */}
      <Modal
        show={Boolean(zoomedPhoto)}
        onHide={() => setZoomedPhoto("")}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Player Photo</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-center">
          {zoomedPhoto && (
            <img
              src={zoomedPhoto}
              alt="Enlarged player"
              style={{
                maxWidth: "100%",
                maxHeight: "75vh",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          )}
        </Modal.Body>
      </Modal>
      <Modal
        show={showDeleteModal}
        onHide={() => {
          if (!deletingPlayerId) {
            setShowDeleteModal(false);
            setSelectedPlayer(null);
          }
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selectedPlayer && (
            <>
              <p>Are you sure you want to delete this player?</p>

              <div className="p-3 bg-light rounded">
                <strong>{selectedPlayer.name}</strong>
                <br />
                <small className="text-muted">
                  {selectedPlayer.tournamentTitle}
                </small>
                <br />
                <small className="text-muted">{selectedPlayer.email}</small>
              </div>

              <p className="text-danger mt-3 mb-0">
                This action cannot be undone.
              </p>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            disabled={!!deletingPlayerId}
            onClick={() => {
              setShowDeleteModal(false);
              setSelectedPlayer(null);
            }}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={handleDeletePlayer}
            disabled={!!deletingPlayerId}
          >
            {deletingPlayerId ? "Deleting..." : "Yes, Delete"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
