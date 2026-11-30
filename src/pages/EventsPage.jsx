import React, { useEffect, useState } from "react";
import {
  Card,
  Button,
  Container,
  Row,
  Col,
  Badge,
  Spinner,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PaginationComponent from "../components/pagination";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

const PAGE_SIZE = 3;

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [upcomingPage, setUpcomingPage] = useState(1);
  const [pastPage, setPastPage] = useState(1);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`);
      const data = await res.json();

      if (res.ok) {
        setEvents(data);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Compare dates using the start of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const pastEvents = events
    .filter((e) => new Date(e.date) < today)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Get events for the current page
  const paginate = (items, currentPage) => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return items.slice(startIndex, startIndex + PAGE_SIZE);
  };

  const handleRegister = (eventId) => {
    alert(`Register clicked for event: ${eventId}`);
  };

  const EventCard = ({ event, isPast }) => {
    return (
      <Card
        className="mb-4 shadow-lg border-0 event-card"
        style={{
          borderRadius: "16px",
          overflow: "hidden",
          transition: "0.3s",
        }}
      >
        <div
          style={{
            background: isPast
              ? "#6c757d"
              : "linear-gradient(135deg, #28a745, #20c997)",
            height: "8px",
          }}
        />

        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <Card.Title className="mb-0">{event.title}</Card.Title>

            <Badge bg={isPast ? "secondary" : "success"}>
              {isPast ? "Past Event" : "Upcoming"}
            </Badge>
          </div>

          <Card.Text>{event.description}</Card.Text>

          <p className="mb-1">
            📍 <strong>{event.location?.name}</strong>, {event.location?.city}
          </p>

          <p className="mb-1">
            🕒 {event.startTime} - {event.endTime}
          </p>

          <p className="mb-3">📅 {new Date(event.date).toDateString()}</p>

          {!isPast && (
            <Button
              variant="success"
              className="w-100"
              onClick={() => navigate(`/events/${event._id}/register`)}
            >
              Register
            </Button>
          )}
        </Card.Body>
      </Card>
    );
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Upcoming Events */}
      <h2 className="mb-3">🟢 Upcoming Events</h2>

      {upcomingEvents.length === 0 ? (
        <p>No upcoming events</p>
      ) : (
        <>
          <Row>
            {paginate(upcomingEvents, upcomingPage).map((event) => (
              <Col md={4} key={event._id}>
                <EventCard event={event} isPast={false} />
              </Col>
            ))}
          </Row>

          <PaginationComponent
            pageSize={PAGE_SIZE}
            itemsCount={upcomingEvents.length}
            currentPage={upcomingPage}
            onPageChange={setUpcomingPage}
          />
        </>
      )}

      {/* Past Events */}
      <h2 className="mt-5 mb-3">⚫ Past Events</h2>

      {pastEvents.length === 0 ? (
        <p>No past events</p>
      ) : (
        <>
          <Row>
            {paginate(pastEvents, pastPage).map((event) => (
              <Col md={4} key={event._id}>
                <EventCard event={event} isPast={true} />
              </Col>
            ))}
          </Row>

          <PaginationComponent
            pageSize={PAGE_SIZE}
            itemsCount={pastEvents.length}
            currentPage={pastPage}
            onPageChange={setPastPage}
          />
        </>
      )}
    </Container>
  );
}
