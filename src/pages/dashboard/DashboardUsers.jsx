import { useNavigate } from "react-router-dom";
import BreadCrump from "../../components/breadCrump";
import { ArrowLeft, PlusLg, Pencil, Trash } from "react-bootstrap-icons";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, Badge, Spinner, InputGroup } from "react-bootstrap";
import { Container, Row, Col, Card, Button, Form } from "react-bootstrap";
import { TeamPageButton } from "../../styles/teams.style";

const API_BASE_URL = (
  import.meta.env.VITE_BACKEND_URL || "no backend service working!"
).replace(/\/$/, "");

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  city: "",
  password: "",
};

export default function UserManagement() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [token, setToken] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");

      const authToken =
        storedUser?.token ||
        storedUser?.accessToken ||
        localStorage.getItem("token") ||
        "";

      if (!storedUser || !authToken) {
        navigate("/notFound", { replace: true });
        return;
      }

      setToken(authToken);

      setIsSuperAdmin(
        String(storedUser.role || "").toLowerCase() === "superadmin",
      );
    } catch (error) {
      console.error("Authentication initialization failed:", error);
      localStorage.removeItem("user");
      navigate("/notFound", { replace: true });
    } finally {
      setAuthReady(true);
    }
  }, [navigate]);

  const fetchUsers = useCallback(
    async (signal) => {
      if (!token || !API_BASE_URL || API_BASE_URL.includes("no backend")) {
        throw new Error("Backend URL is not configured.");
      }

      let lastError;

      for (let attempt = 0; attempt < 3; attempt++) {
        if (signal?.aborted) return;

        try {
          const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
            cache: "no-store",
            signal,
          });

          const result = await response.json().catch(() => ({}));

          if (!response.ok) {
            const error = new Error(
              result.message || `Unable to load users (${response.status})`,
            );

            if (response.status < 500) {
              throw error;
            }

            lastError = error;
          } else {
            const userList = Array.isArray(result) ? result : result.data || [];

            if (!Array.isArray(userList)) {
              throw new Error("Invalid users API response.");
            }

            if (!signal?.aborted) {
              setUsers(
                userList.filter(
                  (user) => String(user.role || "").toLowerCase() === "user",
                ),
              );
            }

            return;
          }
        } catch (error) {
          if (error.name === "AbortError") return;

          if (
            error.message.includes("(4") ||
            error.message === "Backend URL is not configured."
          ) {
            throw error;
          }

          lastError = error;
        }

        if (attempt < 2) {
          await new Promise((resolve) =>
            setTimeout(resolve, 1000 * (attempt + 1)),
          );
        }
      }

      throw lastError || new Error("Unable to load users.");
    },
    [token],
  );

  useEffect(() => {
    if (!authReady || !token) return;

    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        setLoading(true);
        await fetchUsers(controller.signal);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Users fetch error:", error);
          alert(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => controller.abort();
  }, [authReady, token, fetchUsers]);

  const filteredUsers = users.filter((user) => {
    const term = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phone?.toLowerCase().includes(term) ||
      user.city?.toLowerCase().includes(term)
    );
  });

  const openAddModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      city: user.city || "",
      password: "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isSuperAdmin) return;

    try {
      setSaving(true);

      const payload = { ...form };

      if (editingUser && !payload.password.trim()) {
        delete payload.password;
      }

      const url = editingUser
        ? `${API_BASE_URL}/api/users/${editingUser._id}`
        : `${API_BASE_URL}/api/users`;

      const response = await fetch(url, {
        method: editingUser ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save user");
      }

      closeModal();
      await fetchUsers();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (user) => {
    if (!isSuperAdmin) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${user._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete user");
      }

      setUsers((prev) => prev.filter((item) => item._id !== user._id));
    } catch (error) {
      alert(error.message);
    }
  };

  const closeDeleteModal = () => setUserToDelete(null);

  const confirmDeleteUser = () => {
    const user = userToDelete;
    closeDeleteModal();

    if (user) {
      deleteUser(user);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container className="py-3">
      <BreadCrump />

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">User Management</h2>
          <p className="text-muted mb-0">
            {filteredUsers.length}{" "}
            {filteredUsers.length === 1 ? "user" : "users"}
          </p>
        </div>

        <div className="d-flex flex-column align-items-end gap-2">
          <TeamPageButton
            variant="outline-secondary"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="me-2" />
            Back to Dashboard
          </TeamPageButton>
          {isSuperAdmin && (
            <Button variant="success" onClick={openAddModal}>
              <PlusLg className="me-2" />
              Add User
            </Button>
          )}
        </div>
      </div>

      <InputGroup className="mb-4">
        <Form.Control
          placeholder="Search by name, email, phone or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <Button variant="outline-secondary" onClick={() => setSearch("")}>
            Clear
          </Button>
        )}
      </InputGroup>

      {!isSuperAdmin && (
        <p className="text-muted mb-3">
          You can view users. Only a superadmin can add, edit or delete them.
        </p>
      )}

      <Row className="g-3">
        {filteredUsers.map((user) => (
          <Col key={user._id} xs={12} sm={6} lg={4} xl={3}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <Card.Title className="mb-1">{user.name}</Card.Title>
                    <Badge bg="success">User</Badge>
                  </div>
                </div>

                <p className="mb-2 text-break">
                  <strong>Email:</strong> {user.email}
                </p>
                <p className="mb-2">
                  <strong>Phone:</strong> {user.phone || "-"}
                </p>
                <p className="mb-3">
                  <strong>City:</strong> {user.city || "-"}
                </p>

                {isSuperAdmin && (
                  <div className="d-flex gap-2 mt-auto">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="flex-grow-1"
                      onClick={() => openEditModal(user)}
                    >
                      <Pencil className="me-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setUserToDelete(user)}
                    >
                      <Trash />
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {filteredUsers.length === 0 && (
        <div className="text-center text-muted py-5">No users found.</div>
      )}

      <Modal show={showModal} onHide={closeModal} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editingUser ? "Edit User" : "Add New User"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>City</Form.Label>
              <Form.Control
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>
                {editingUser ? "New Password (optional)" : "Password"}
              </Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required={!editingUser}
                minLength={6}
                placeholder={
                  editingUser ? "Leave blank to keep current password" : ""
                }
              />
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={saving}>
              {saving
                ? "Saving..."
                : editingUser
                  ? "Save Changes"
                  : "Create User"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={Boolean(userToDelete)} onHide={closeDeleteModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete {userToDelete?.name}? This action
          cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDeleteModal}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeleteUser}>
            Yes, delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
