import React from "react";
import { Modal, Form, Row, Col, Button } from "react-bootstrap";

export default function EventManagement({
  editingId,
  form,
  handleChange,
  handleSubmit,
}) {
  const handleRegistrationChange = (e) => {
    const value = e.target.value;

    // Update registration status.
    handleChange(e);

    // Automatically complete event when registration is closed.
    if (value === "closed") {
      handleChange({
        target: {
          name: "status",
          value: "completed",
        },
      });
    }
  };
  console.log("EventManagement form:", form);
  return (
    <>
      <Modal.Header closeButton className="event-modal-header">
        <Modal.Title className="event-modal-title">
          {editingId ? "Edit Event" : "Create Event"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="event-modal-body">
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Control
                placeholder="Title"
                name="title"
                value={form.title || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={6}>
              <Form.Control
                type="date"
                name="date"
                value={form.date || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={6}>
              <Form.Control
                type="date"
                name="endDate"
                value={form.endDate || ""}
                onChange={handleChange}
                className="event-input"
              />
            </Col>

            <Col md={6}>
              <Form.Control
                placeholder="Start Time"
                name="startTime"
                value={form.startTime || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={6}>
              <Form.Control
                placeholder="End Time"
                name="endTime"
                value={form.endTime || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={12}>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Description"
                name="description"
                value={form.description || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={4}>
              <Form.Control
                placeholder="Location Name"
                name="location.name"
                value={form.location?.name || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={4}>
              <Form.Control
                placeholder="Address"
                name="location.address"
                value={form.location?.address || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={4}>
              <Form.Control
                placeholder="City"
                name="location.city"
                value={form.location?.city || ""}
                onChange={handleChange}
                className="event-input"
                required
              />
            </Col>

            <Col md={6}>
              <Form.Label>Registration Status</Form.Label>
              <Form.Select
                name="registrationStatus"
                value={form.registrationStatus || "closed"}
                onChange={handleRegistrationChange}
                className="event-input"
              >
                <option value="open">Registration Open</option>
                <option value="closed">Registration Closed</option>
              </Form.Select>
            </Col>

            <Col md={6}>
              <Form.Label>Registration Opens</Form.Label>
              <Form.Control
                type="date"
                name="registrationOpensAt"
                value={form.registrationOpensAt || ""}
                onChange={handleChange}
                className="event-input"
              />
            </Col>

            <Col md={6}>
              <Form.Label>Registration Closes</Form.Label>
              <Form.Control
                type="date"
                name="registrationClosesAt"
                value={form.registrationClosesAt || ""}
                onChange={handleChange}
                className="event-input"
              />
            </Col>

            <Col md={12}>
              <Button type="submit" className="event-submit-btn w-100">
                {editingId ? "Update Event" : "Save Event"}
              </Button>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
    </>
  );
}
