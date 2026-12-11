import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "react-bootstrap-icons";
import BreadCrump from "../../components/breadCrump";
import { Button, Spinner, Modal } from "react-bootstrap";
import { Container, Row, Col, Card } from "react-bootstrap";
import EventManagement from "../../components/eventmanagement";
import { TeamPageButton } from "../../styles/teams.style";

const initialForm = {
  title: "",
  description: "",
  date: "",
  endDate: "",
  startTime: "",
  endTime: "",
  eventType: "tournament",
  status: "upcoming",
  approvalStatus: "Pending",
  registrationStatus: "closed",
  registrationOpensAt: "",
  registrationClosesAt: "",
  year: new Date().getFullYear(),
  maxParticipants: 22,
  isPublic: true,
  champion: "",
  location: {
    name: "",
    address: "",
    city: "",
  },
};

const formatDateInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? ""
    : parsedDate.toISOString().slice(0, 10);
};

export default function EventsPage() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteEventId, setDeleteEventId] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
    /\/$/,
    "",
  );

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWithRetry = async (url, signal, attempts = 3) => {
    let lastError;

    if (!API_BASE_URL) {
      throw new Error("Backend URL is not configured.");
    }

    for (let attempt = 0; attempt < attempts; attempt++) {
      if (signal?.aborted) {
        throw new DOMException("Request aborted", "AbortError");
      }

      try {
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal,
          cache: "no-store",
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const requestError = new Error(
            data.message || `API request failed: ${response.status}`,
          );

          if (response.status < 500) {
            throw requestError;
          }

          lastError = requestError;
        } else {
          return data;
        }
      } catch (requestError) {
        if (signal?.aborted || requestError.name === "AbortError") {
          throw requestError;
        }

        if (requestError.message.includes("API request failed: 4")) {
          throw requestError;
        }

        lastError = requestError;
      }

      if (attempt < attempts - 1) {
        await sleep(1000 * (attempt + 1));
      }
    }

    throw lastError || new Error("Unable to load data.");
  };

  const fetchEvents = async (signal) => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchWithRetry(`${API_BASE_URL}/api/events`, signal);

      const eventData = Array.isArray(result) ? result : result.data;

      if (!Array.isArray(eventData)) {
        throw new Error("Invalid events API response.");
      }

      if (!signal?.aborted) {
        setEvents(eventData);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Error fetching events:", err);
        setError("Unable to load events. Please try again later.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchEvents(controller.signal);

    return () => controller.abort();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    const fieldValue = type === "checkbox" ? checked : value;

    if (name.startsWith("location.")) {
      const locationField = name.split(".")[1];

      setForm((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          [locationField]: fieldValue,
        },
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...initialForm,
      location: { ...initialForm.location },
    });
    setShowModal(true);
  };

  const openEdit = (event) => {
    setEditingId(event._id);

    setForm({
      ...initialForm,
      ...event,
      date: formatDateInput(event.date),
      endDate: formatDateInput(event.endDate),
      registrationOpensAt: formatDateInput(event.registrationOpensAt),
      registrationClosesAt: formatDateInput(event.registrationClosesAt),
      location: {
        ...initialForm.location,
        ...(event.location || {}),
      },
      approvalStatus: event.approvalStatus || "Pending",
      registrationStatus: event.registrationStatus || "closed",
      status: event.status || "upcoming",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const isEditing = Boolean(editingId);

    const method = isEditing ? "PATCH" : "POST";

    const url = isEditing
      ? `${API_BASE_URL}/api/events/${editingId}`
      : `${API_BASE_URL}/api/events`;

    try {
      const payload = {
        ...form,
        year: Number(form.year),
        maxParticipants: Number(form.maxParticipants),
        date: form.date,
        endDate: form.endDate || null,
        registrationOpensAt: form.registrationOpensAt || null,
        registrationClosesAt: form.registrationClosesAt || null,
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error saving event.");
      }

      await fetchEvents();
      setShowModal(false);

      toast.success(
        isEditing
          ? "Event updated successfully!"
          : "Event created successfully!",
        {
          position: "bottom-left",
          autoClose: 3000,
        },
      );
    } catch (error) {
      console.error("Error saving event:", error);

      toast.error(error.message || "Something went wrong!", {
        position: "bottom-left",
        autoClose: 3000,
      });
    }
  };

  // DELETE EVENT
  const deleteEvent = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE_URL}/api/events/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete event.");
      }

      setEvents((prev) => prev.filter((event) => event._id !== id));

      toast.success("Event deleted successfully!");
    } catch (error) {
      toast.error(error.message || "Unable to delete event.");
    }
  };

  const requestDeleteEvent = (id) => {
    setDeleteEventId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteEventId(null);
  };

  const confirmDeleteEvent = () => {
    const id = deleteEventId;
    closeDeleteModal();

    if (id) {
      deleteEvent(id);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <BreadCrump />

      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Event Management</h2>

          <div className="d-flex flex-column align-items-end gap-2">
            <TeamPageButton
              variant="outline-secondary"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft className="me-2" />
              Back to Dashboard
            </TeamPageButton>

            <Button onClick={openCreate}>+ Create Event</Button>
          </div>
        </div>

        {error && <p className="text-danger">{error}</p>}

        <Row>
          {events.map((event) => (
            <Col md={4} key={event._id}>
              <Card className="mb-3 shadow-sm">
                <Card.Body>
                  <Card.Title>{event.title}</Card.Title>

                  <Card.Text>{event.description}</Card.Text>

                  <p>
                    📍 {event.location?.name}, {event.location?.city}
                  </p>

                  <p>📅 {new Date(event.date).toDateString()}</p>

                  <hr />

                  <p>
                    <strong>Event status:</strong> {event.status}
                  </p>

                  <p>
                    <strong>Registration:</strong>{" "}
                    {event.registrationStatus === "open" ? "Open" : "Closed"}
                  </p>

                  <div className="d-flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => openEdit(event)}
                    >
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => requestDeleteEvent(event._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* CREATE / EDIT EVENT MODAL */}
        <Modal
          show={showModal}
          onHide={() => setShowModal(false)}
          size="lg"
          centered
        >
          <EventManagement
            editingId={editingId}
            form={form}
            setForm={setForm}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
          />
        </Modal>

        {/* DELETE EVENT MODAL */}
        <Modal show={showDeleteModal} onHide={closeDeleteModal} centered>
          <Modal.Header closeButton>
            <Modal.Title>Confirm deletion</Modal.Title>
          </Modal.Header>

          <Modal.Body>Are you sure you want to delete this event?</Modal.Body>

          <Modal.Footer>
            <Button variant="secondary" onClick={closeDeleteModal}>
              Cancel
            </Button>

            <Button variant="danger" onClick={confirmDeleteEvent}>
              Yes, delete
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </Container>
  );
}
