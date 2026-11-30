import React from "react";
import { image3 } from "../utils/links";
import { Link } from "react-router-dom";
import { dummyEvents } from "../data/dummyData";
import {
  ArrowRight,
  Calendar2CheckFill,
  ClockHistory,
  TrophyFill,
} from "react-bootstrap-icons";
import { Container, Row, Col, Card, Button, Badge } from "react-bootstrap";

export default function Events() {
  const currentYear = new Date().getFullYear();

  const upcomingEvents = dummyEvents.filter((event) => {
    const eventDate = new Date(event.date);
    return (
      !isNaN(eventDate.getTime()) &&
      eventDate.getTime() >= new Date().setHours(0, 0, 0, 0) &&
      eventDate.getFullYear() === 2027
    );
  });

  const pastEvents = dummyEvents.filter((event) => {
    const eventDate = new Date(event.date);
    return (
      !isNaN(eventDate.getTime()) &&
      eventDate < new Date(new Date().setHours(0, 0, 0, 0))
    );
  });

  const EventCard = ({ event, upcoming }) => (
    <Col lg={6} md={6} sm={12} className="mb-3" key={event.id}>
      <Card
        className="h-100 border-0 shadow-sm"
        style={{
          borderRadius: "16px",
          overflow: "hidden",
          background: "#b4b4b4f0",
          boxShadow: upcoming
            ? "0 5px 18px rgba(25, 135, 84, 0.12)"
            : "0 3px 12px rgba(0, 0, 0, 0.06)",
          transition: "all 0.25s ease",
        }}
      >
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <Badge
              bg={upcoming ? "success" : "secondary"}
              className="px-3 py-2"
            >
              {upcoming ? "Upcoming Event" : "Completed Event"}
            </Badge>

            <small className="text-muted">
              <Calendar2CheckFill className="me-1" />
              {event.date}
            </small>
          </div>

          <div className="d-flex align-items-center gap-3 mb-3">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: 65,
                height: 65,
                flexShrink: 0,
                background: upcoming ? "#e8f5ed" : "#f1f1f1",
              }}
            >
              <img
                src="/logo.png"
                alt="Event logo"
                width={50}
                height={50}
                style={{ objectFit: "contain" }}
              />
            </div>

            <div>
              <Card.Title className="fw-bold mb-1">{event.title}</Card.Title>

              <small className="text-muted">Organized by {event.author}</small>
            </div>
          </div>

          <hr />

          <Card.Text className="text-muted small">
            {event.description}
          </Card.Text>

          <div className="d-flex justify-content-between align-items-center mt-4">
            <small className="text-muted">
              {upcoming ? (
                <>
                  <ClockHistory className="me-1" />
                  Coming soon
                </>
              ) : (
                <>
                  <TrophyFill className="me-1" />
                  Event completed
                </>
              )}
            </small>

            <Button
              variant={upcoming ? "success" : "outline-secondary"}
              className="rounded-pill px-4"
              as={Link}
              to={`/events/${event.id}`}
            >
              Read More <ArrowRight className="ms-1" />
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );

  return (
    <Container fluid className="">
      {/* Events Hero */}
      <div
        className="position-relative d-flex align-items-center gap-2 flex-wrap"
        style={{
          minHeight: "280px",
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.8), rgba(0,0,0,0.35)), url(${image3})`,
          backgroundSize: "cover",
          backgroundPosition: "center 45%",
          borderRadius: "0 0 20px 20px",
        }}
      >
        <Container className="py-5 text-white">
          <Badge bg="success" className="mb-3 px-3 py-2">
            EVENTS & TOURNAMENTS
          </Badge>

          <h1 className="fw-bold display-5 mb-3">Discover Our Events</h1>

          <p className="lead mb-0" style={{ maxWidth: "" }}>
            Explore upcoming tournaments, exciting competitions and memorable
            events from previous years.
          </p>
        </Container>
      </div>
      <section
        className="mb-5 mt-5 p-4"
        style={{
          borderRadius: "20px",
        }}
      >
        <div className="d-flex justify-content-between align-items-center flex-wrap mb-4 gap-2">
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Calendar2CheckFill size={25} className="text-success" />
              <h2 className="fw-bold mb-0">Upcoming Events</h2>
            </div>

            {/* <p className="text-muted mb-0">Events scheduled for 2027</p> */}
          </div>

          <Badge bg="success" className="px-3 py-2">
            {upcomingEvents.length} Events · 2027
          </Badge>
        </div>

        {upcomingEvents.length > 0 ? (
          <Row className="g-3">
            {upcomingEvents.map((event) => (
              <EventCard event={event} upcoming={true} key={event.id} />
            ))}
          </Row>
        ) : (
          <div className="bg-light rounded-4 p-5 text-center">
            <Calendar2CheckFill size={45} className="text-success mb-3" />
            <h5 className="fw-bold">2027 Events Coming Soon</h5>
            <p className="text-muted mb-0">
              Stay tuned! Upcoming event announcements will appear here.
            </p>
          </div>
        )}
      </section>

      <hr className="my-5" />

      {/* Past Events */}
      <section className="mb-5 mt-5 p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap mb-4 gap-2">
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <ClockHistory size={25} className="text-secondary" />
              <h2 className="fw-bold mb-0">Past Events</h2>
            </div>

            <p className="text-muted mb-0">
              Highlights and memories from previous events
            </p>
          </div>

          <Badge bg="secondary" className="px-3 py-2">
            {pastEvents.length} Completed Events
          </Badge>
        </div>

        {pastEvents.length > 0 ? (
          <Row className="g-3">
            {pastEvents.map((event) => (
              <EventCard event={event} upcoming={false} key={event.id} />
            ))}
          </Row>
        ) : (
          <div className="bg-light rounded-4 p-5 text-center">
            <ClockHistory size={40} className="text-secondary mb-3" />
            <h5 className="fw-bold">No Past Events Yet</h5>
            <p className="text-muted mb-0">
              Completed events will be displayed here.
            </p>
          </div>
        )}
      </section>
    </Container>
  );
}
