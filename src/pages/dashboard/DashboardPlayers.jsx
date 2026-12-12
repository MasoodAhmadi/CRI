import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { paginate } from "../../utils/paginate";
import MembershipPage from "../MembershipPage";
import { ArrowLeft, PlusLg } from "react-bootstrap-icons";
import BreadCrump from "../../components/breadCrump";
import useWindowSize from "../../utils/useWindowsSize";
import { Col, Card, Modal, Table } from "react-bootstrap";
import { Form, Button, Container } from "react-bootstrap";
import PaginationComponent from "../../components/pagination";
import { Row, Badge } from "react-bootstrap";
import { TeamPageButton } from "../../styles/teams.style";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);

const PLAYER_STATUSES = ["Pending", "Approved", "Rejected"];

export default function PlayersManagement() {
  const navigate = useNavigate();
  const size = useWindowSize();

  const [players, setPlayers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [authToken, setAuthToken] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [show, setShow] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePlayerId, setDeletePlayerId] = useState(null);
  const [pageSize] = useState(10);
  const [updatingPlayerId, setUpdatingPlayerId] = useState(null);
  const [editingPlayer, setEditingPlayer] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    city: "",
    role: "",
  });
  const [isSavingPlayer, setIsSavingPlayer] = useState(false);

  // FETCH PLAYERS
  const fetchPlayers = useCallback(async () => {
    try {
      const token =
        localStorage.getItem("token") ||
        JSON.parse(localStorage.getItem("user") || "{}").token ||
        "";

      const endpoint = isSuperAdmin
        ? `${API_BASE_URL}/api/players/admin`
        : `${API_BASE_URL}/api/players`;
      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const result = await response.json().catch(() => ({}));
      const playerData = Array.isArray(result) ? result : result.data;
      console.log("Fetched Players:", playerData);

      if (
        !response.ok ||
        result.success === false ||
        !Array.isArray(playerData)
      ) {
        throw new Error(result.message || "Failed to fetch players");
      }

      setPlayers(playerData);
    } catch (error) {
      console.error("Error fetching players:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isSuperAdmin]);

  // CHECK AUTHENTICATION AND ROLE
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token =
      localStorage.getItem("token") ||
      JSON.parse(storedUser || "{}").token ||
      "";

    if (!storedUser || !token) {
      navigate("/notFound");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      setAuthToken(token);

      setIsSuperAdmin(
        String(user.role || user.user?.role || "").toLowerCase() ===
          "superadmin",
      );

      setIsLoading(false);
    } catch (error) {
      console.error("Invalid stored user:", error);

      localStorage.removeItem("user");
      localStorage.removeItem("token");

      navigate("/notFound");
    }
  }, [navigate]);

  useEffect(() => {
    if (!isLoading) {
      fetchPlayers();
    }
  }, [isLoading, fetchPlayers]);

  // SEARCH
  const handleSearch = (e) => {
    setSearchInputValue(e.target.value);
    setCurrentPage(1);
  };

  const filteredPlayers = players.filter((player) => {
    const search = searchInputValue.toLowerCase();

    return (
      player.name?.toLowerCase().includes(search) ||
      player.city?.toLowerCase().includes(search)
    );
  });

  const paginatedPlayers = paginate(filteredPlayers, currentPage, pageSize);

  // console.log("Filtered Players:", filteredPlayers);
  // console.log("Paginated Players:", paginatedPlayers);
  // Update player status - SUPERADMIN ONLY
  const updatePlayerStatus = async (id, newStatus) => {
    if (!isSuperAdmin) {
      alert("Only superadmin can update player status.");
      return;
    }

    if (!authToken) {
      alert("Authentication token not found. Please log in again.");
      return;
    }

    const player = players.find((item) => item._id === id);
    const currentStatus = player?.status || "Pending";

    if (
      !player ||
      currentStatus === newStatus ||
      !PLAYER_STATUSES.includes(newStatus)
    ) {
      return;
    }

    try {
      setUpdatingPlayerId(id);

      const response = await fetch(`${API_BASE_URL}/api/players/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update status");
      }

      setPlayers((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...result.data } : item,
        ),
      );
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message);
    } finally {
      setUpdatingPlayerId(null);
    }
  };

  // DELETE PLAYER - SUPERADMIN ONLY
  const onDeletePlayer = async (id) => {
    if (!isSuperAdmin) {
      alert("Only superadmin can delete players.");
      return;
    }

    if (!authToken) {
      alert("Authentication token not found.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/players/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete player");
      }

      setPlayers((prev) => prev.filter((player) => player._id !== id));
    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message);
    }
  };

  const requestDeletePlayer = (id) => {
    if (!isSuperAdmin) {
      alert("Only superadmin can delete players.");
      return;
    }

    if (!authToken) {
      alert("Authentication token not found.");
      return;
    }

    setDeletePlayerId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeletePlayerId(null);
  };

  const confirmDeletePlayer = () => {
    const id = deletePlayerId;
    closeDeleteModal();

    if (id) {
      onDeletePlayer(id);
    }
  };

  // REGISTRATION MODAL
  const closeModalRegistration = () => setShow(false);
  const openModalRegistration = () => setShow(true);

  const openEditPlayer = (player) => {
    if (!isSuperAdmin) return;

    setEditingPlayer(player);
    setEditForm({
      name: player.name || "",
      phone: player.phone || "",
      city: player.city || "",
      role: player.role || "",
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleUpdatePlayer = async (event) => {
    event.preventDefault();

    if (!isSuperAdmin || !authToken || !editingPlayer) {
      alert("Superadmin authentication is required.");
      return;
    }

    try {
      setIsSavingPlayer(true);

      const response = await fetch(
        `${API_BASE_URL}/api/players/${editingPlayer._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(editForm),
        },
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Failed to update player.");
      }

      setEditingPlayer(null);
      await fetchPlayers();
    } catch (error) {
      console.error("Update player error:", error);
      alert(error.message || "Failed to update player.");
    } finally {
      setIsSavingPlayer(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" />
          <p className="fw-semibold text-muted">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <Container className="pt-3">
      <BreadCrump />

      <Card
        className="mb-4"
        style={{
          width: "100%",
          backgroundColor: "#e3e4e6",
          borderColor: "#4cb04f",
        }}
      >
        <Card.Body>
          <Card.Title>Important!</Card.Title>
          <Card.Text>
            All player registrations for the cricket tournament in Tampere will
            be reviewed to verify payment before approval.
          </Card.Text>
        </Card.Body>
      </Card>

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h1>Player Management</h1>
          <p>
            {filteredPlayers.length}{" "}
            {filteredPlayers.length === 1 ? "player" : "players"} found
          </p>
        </div>

        <div className="d-flex align-items-center gap-3">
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

      {/* SEARCH AND ADD PLAYER */}
      <Row className="my-3">
        <Col md={isSuperAdmin ? 10 : 10}>
          <Form.Control
            type="text"
            placeholder="Search by name or city"
            value={searchInputValue}
            onChange={handleSearch}
          />
        </Col>

        <Col md={isSuperAdmin ? 2 : 2} className={!isSuperAdmin ? "mt-0" : ""}>
          <Button
            variant="success"
            className={`w-100 d-flex justify-content-center gap-2 ${
              !isSuperAdmin ? "mt-0" : ""
            }`}
            onClick={openModalRegistration}
          >
            <PlusLg size={15} className="mt-2" />
            Add Player
          </Button>

          <Modal show={show} onHide={closeModalRegistration} centered size="xl">
            <Modal.Header closeButton>
              <Modal.Title>Player registration</Modal.Title>
            </Modal.Header>

            <MembershipPage
              onMemberAdded={() => {
                fetchPlayers();
                closeModalRegistration();
              }}
            />
          </Modal>
        </Col>
      </Row>

      {/* PAGINATION */}
      <div className="d-flex justify-content-center">
        <PaginationComponent
          itemsCount={filteredPlayers.length}
          onPageChange={setCurrentPage}
          currentPage={currentPage}
          pageSize={pageSize}
        />
      </div>

      {/* PLAYERS TABLE */}
      <Table
        striped
        hover
        responsive="md"
        size="sm"
        style={{
          fontSize: size.width < 786 ? "9px" : "inherit",
        }}
      >
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>City</th>
            <th>Role</th>
            <th>Status</th>
            <th className="text-center">Approval</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedPlayers.map((player) => (
            <tr key={player._id}>
              <td>{player.name}</td>
              <td>{player.phone || "-"}</td>
              <td>{player.city || "-"}</td>
              <td>{player.role || "-"}</td>

              {/* PLAYER STATUS */}
              <td>
                <Badge
                  bg={
                    player.status === "Approved"
                      ? "success"
                      : player.status === "Rejected"
                        ? "danger"
                        : "warning"
                  }
                  text={player.status === "Pending" ? "dark" : undefined}
                >
                  {player.status || "Pending"}
                </Badge>
              </td>

              {/* APPROVAL CONTROL */}
              <td className="text-center">
                <Form.Select
                  aria-label={`Player status for ${player.name}`}
                  className="mx-auto"
                  style={{ maxWidth: "140px" }}
                  value={player.status || "Pending"}
                  disabled={!isSuperAdmin || updatingPlayerId === player._id}
                  onChange={(event) =>
                    updatePlayerStatus(player._id, event.target.value)
                  }
                >
                  {PLAYER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Form.Select>
              </td>

              <td className="text-center">
                <div className="d-flex justify-content-center gap-2">
                  <Button
                    size="sm"
                    variant="outline-primary"
                    disabled={!isSuperAdmin}
                    onClick={() => openEditPlayer(player)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={!isSuperAdmin}
                    onClick={() => requestDeletePlayer(player._id)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}

          {paginatedPlayers.length === 0 && (
            <tr>
              <td colSpan={7} className="text-center py-4">
                No players found.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal
        show={Boolean(editingPlayer)}
        onHide={() => setEditingPlayer(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Player</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdatePlayer}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="name"
                value={editForm.name}
                onChange={handleEditChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                name="phone"
                value={editForm.phone}
                onChange={handleEditChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>City</Form.Label>
              <Form.Control
                name="city"
                value={editForm.city}
                onChange={handleEditChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Control
                name="role"
                value={editForm.role}
                onChange={handleEditChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setEditingPlayer(null)}
              disabled={isSavingPlayer}
            >
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={isSavingPlayer}>
              {isSavingPlayer ? "Saving..." : "Save Changes"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showDeleteModal} onHide={closeDeleteModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this player? This action cannot be
          undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDeleteModal}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeletePlayer}>
            Yes, delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
