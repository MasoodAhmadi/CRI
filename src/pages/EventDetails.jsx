import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Spinner,
  Alert,
  Badge,
} from "react-bootstrap";
import {
  CalendarEvent,
  Clock,
  GeoAlt,
  ArrowLeft,
  Person,
  InfoCircle,
} from "react-bootstrap-icons";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/api/events/${id}`);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Event not found."
              : "Unable to load event details.",
          );
        }

        const data = await response.json();
        setEvent(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="success" />
        <p className="mt-3">Loading tournament details...</p>
      </Container>
    );
  }

  if (error || !event) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error || "Event not found."}</Alert>
        <Button variant="success" onClick={() => navigate("/events")}>
          Back to Events
        </Button>
      </Container>
    );
  }

  // Compare calendar dates, not the current time
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDay = event.date ? new Date(event.date) : null;
  if (eventDay) eventDay.setHours(0, 0, 0, 0);

  const isPastEvent = eventDay && eventDay < today;

  const eventDate = event.date
    ? new Date(event.date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not announced";

  const formatTime = (time) => time || "Not announced";

  return (
    <div className="event-details-page">
      <Container className="py-5">
        <Button
          variant="outline-success"
          className="mb-4"
          onClick={() => navigate("/events")}
        >
          <ArrowLeft className="me-2" />
          Back to Events
        </Button>

        {/* Event Header */}
        <div className="event-details-header mb-4">
          <Badge bg={isPastEvent ? "secondary" : "success"} className="mb-3">
            {isPastEvent ? "Completed Event" : "Upcoming Tournament"}
          </Badge>

          <h1>{event.title}</h1>
          <p>{event.description}</p>
        </div>

        <Row className="g-4">
          <Col lg={8}>
            <Card className="event-info-card border-0 shadow-sm">
              <Card.Body className="p-4">
                <h4 className="mb-4">
                  <InfoCircle className="me-2 text-success" />
                  Tournament Details
                </h4>

                <div className="event-detail-item">
                  <CalendarEvent />
                  <div>
                    <strong>Date</strong>
                    <p>{eventDate}</p>
                  </div>
                </div>

                <div className="event-detail-item">
                  <Clock />
                  <div>
                    <strong>Start Time</strong>
                    <p>{formatTime(event.startTime)}</p>
                  </div>
                </div>

                <div className="event-detail-item">
                  <Clock />
                  <div>
                    <strong>End Time</strong>
                    <p>{formatTime(event.endTime)}</p>
                  </div>
                </div>

                <div className="event-detail-item">
                  <GeoAlt />
                  <div>
                    <strong>Location</strong>
                    <p>
                      {[
                        event.location?.name,
                        event.location?.address,
                        event.location?.city,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Location not announced"}
                    </p>
                  </div>
                </div>

                {event.organizer && (
                  <div className="event-detail-item">
                    <Person />
                    <div>
                      <strong>Organizer</strong>
                      <p>{event.organizer.name || "Tampere Sports"}</p>
                    </div>
                  </div>
                )}

                <hr />

                <h5 className="mb-3">About This Tournament</h5>
                <p className="event-full-description">
                  {event.description || "No additional information available."}
                </p>

                {event.registrationDeadline && (
                  <p>
                    <strong>Registration Deadline: </strong>
                    {new Date(event.registrationDeadline).toLocaleDateString(
                      "en-GB",
                    )}
                  </p>
                )}

                {event.entryFee && (
                  <p>
                    <strong>Entry Fee: </strong>
                    {event.entryFee}
                  </p>
                )}

                {event.maxTeams && (
                  <p>
                    <strong>Maximum Teams: </strong>
                    {event.maxTeams}
                  </p>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Registration Sidebar */}
          <Col lg={4}>
            <Card className="event-register-card border-0 shadow-sm">
              <Card.Body className="p-4">
                <h4>
                  {isPastEvent ? "Event Completed" : "Join the Tournament"}
                </h4>

                <p className="text-muted">
                  {isPastEvent
                    ? "This tournament has already taken place. Registration is no longer available."
                    : "Interested in participating? Complete the registration form to join this tournament."}
                </p>

                <div className="mb-3">
                  <strong>Event:</strong>
                  <p>{event.title}</p>
                </div>

                <div className="mb-4">
                  <strong>Date:</strong>
                  <p>{eventDate}</p>
                </div>

                {isPastEvent ? (
                  <Button variant="secondary" className="w-100" disabled>
                    Registration Closed
                  </Button>
                ) : (
                  <Button
                    variant="success"
                    className="w-100"
                    onClick={() => navigate(`/events/${event._id}/register`)}
                  >
                    Register Now
                  </Button>
                )}

                <p className="small text-muted text-center mt-3 mb-0">
                  {isPastEvent
                    ? "Thank you for your interest in this event."
                    : "Please complete the registration form to participate."}
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
