import React, { useEffect, useState } from "react";
import BreadCrump from "../../components/breadCrump";
import { Container, Row, Col, Card } from "react-bootstrap";

import { toast } from "react-toastify";
import { Button, Form, Spinner, Modal } from "react-bootstrap";
import EventManagement from "../../components/eventmanagement";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    location: {
      name: "",
      address: "",
      city: "",
    },
  });

  // ================= FETCH EVENTS =================
  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`);
      const data = await res.json();
      if (res.ok) setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name in form.location) {
      setForm((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          [name]: value,
        },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ================= OPEN CREATE =================
  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      date: "",
      startTime: "",
      endTime: "",
      location: { name: "", address: "", city: "" },
    });
    setShowModal(true);
  };

  // ================= OPEN EDIT =================
  const openEdit = (event) => {
    setEditingId(event._id);

    setForm({
      ...event,
      date: event.date ? new Date(event.date).toISOString().slice(0, 10) : "",
    });

    setShowModal(true);
  };

  // ================= SUBMIT (CREATE / UPDATE) =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const isEditing = Boolean(editingId);

    const method = isEditing ? "PATCH" : "POST";
    const url = isEditing
      ? `${API_BASE_URL}/api/events/${editingId}`
      : `${API_BASE_URL}/api/events`;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error saving event");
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

  // ================= DELETE EVENT =================
  const deleteEvent = async (id) => {
    if (!confirm("Are you sure you want to delete this event?")) return;

    const res = await fetch(`${API_BASE_URL}/api/events/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e._id !== id));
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
    <>
      <Container className="py-4">
        <BreadCrump />
        <Container className="py-4">
          <div className="d-flex justify-content-between mb-3">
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
    </>
  );
}
