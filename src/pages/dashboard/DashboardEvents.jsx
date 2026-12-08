import React, { useEffect, useState } from "react";
import BreadCrump from "../../components/breadCrump";
import { Container, Row, Col, Card } from "react-bootstrap";
import { toast } from "react-toastify";
import { Button, Spinner, Modal } from "react-bootstrap";
import EventManagement from "../../components/eventmanagement";

const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
  /\/$/,
  "",
);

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
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(initialForm);

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch events.");
      }

      setEvents(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error("Fetch events error:", error);
      toast.error(error.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // HANDLE INPUTS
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

  // OPEN CREATE
  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...initialForm,
      location: { ...initialForm.location },
    });
    setShowModal(true);
  };

  // OPEN EDIT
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

      // Support older events that don't have approvalStatus yet
      approvalStatus: event.approvalStatus || "Pending",
      registrationStatus: event.registrationStatus || "closed",
      status: event.status || "upcoming",
    });

    setShowModal(true);
  };

  // CREATE / UPDATE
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
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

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

          <Button onClick={openCreate}>+ Create Event</Button>
        </div>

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

                  {/* <p>
                    <strong>Approval:</strong>{" "}
                    {event.approvalStatus || "Pending"}
                  </p> */}

                  <p>
                    <strong>Event status:</strong> {event.status}
                  </p>

                  <p>
                    <strong>Registration:</strong>{" "}
                    {event.registrationStatus === "open" ? "Open" : "Closed"}
                  </p>

                  <div className="d-flex gap-2">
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
                      onClick={() => deleteEvent(event._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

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
      </Container>
    </Container>
  );
}
