import { useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import useWindowSize from "../utils/useWindowsSize";
import { Container, Row, Col, Card } from "react-bootstrap";
import { ClockHistory, TrophyFill } from "react-bootstrap-icons";
import { Button, Badge, Spinner, Alert } from "react-bootstrap";
import { ArrowRight, Calendar2CheckFill } from "react-bootstrap-icons";
import { Whatsapp, Facebook, Instagram, Share } from "react-bootstrap-icons";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { width } = useWindowSize();
  const navigate = useNavigate();

  const isMobile = width <= 430;

  const API_BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(
    /\/$/,
    "",
  );

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWithRetry = async (url, signal, attempts = 3) => {
    let lastError;

    for (let attempt = 0; attempt < attempts; attempt++) {
      if (signal.aborted) {
        throw new DOMException("Request aborted", "AbortError");
      }

      try {
        if (!API_BASE_URL) {
          throw new Error("Backend URL is not configured.");
        }

        const response = await fetch(url, {
          signal,
          cache: "no-store",
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));

          const error = new Error(
            data.message || `Events API failed: ${response.status}`,
          );

          // Do not retry client errors (4xx).
          if (response.status < 500 || attempt === attempts - 1) {
            throw error;
          }

          lastError = error;
        } else {
          return await response.json();
        }
      } catch (error) {
        if (signal.aborted || error.name === "AbortError") {
          throw error;
        }

        lastError = error;

        if (
          error.message === "Backend URL is not configured." ||
          error.message.startsWith("Events API failed: 4")
        ) {
          throw error;
        }

        if (attempt === attempts - 1) {
          throw error;
        }
      }

      await sleep(1000 * (attempt + 1));
    }

    throw lastError || new Error("Unable to load events.");
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await fetchWithRetry(
          `${API_BASE_URL}/api/events`,
          controller.signal,
        );

        // Supports both { success: true, data: [...] } and direct arrays.
        const eventData = Array.isArray(result) ? result : result.data;

        if (!Array.isArray(eventData)) {
          throw new Error("Invalid events API response.");
        }

        setEvents(eventData);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error fetching events:", err);
          setError("Unable to load events. Please try again later.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => controller.abort();
  }, []);

  const handleShare = async (event, platform) => {
    const eventUrl = `${window.location.origin}/events/${event._id}`;

    const shareText = `${event.title}\n\n${event.description || ""}

📅 Date: ${new Date(event.date).toLocaleDateString()}

Discover more about this event: ${eventUrl}`;

    if (platform === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(shareText)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else if (platform === "instagram") {
      // Opens the device's native sharing menu where available
      if (navigator.share) {
        try {
          await navigator.share({
            title: event.title,
            text: shareText,
            url: eventUrl,
          });
        } catch (error) {
          if (error.name !== "AbortError") {
            console.error("Sharing failed:", error);
          }
        }
      } else {
        try {
          await navigator.clipboard.writeText(eventUrl);
          alert("Event link copied! You can now share it on Instagram.");
        } catch {
          alert(`Copy this event link to share: ${eventUrl}`);
        }
      }
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter((event) => new Date(event.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 2);

  const pastEvents = events
    .filter((event) => new Date(event.date) < today)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 2);

  console.log("Past Events:", pastEvents);

  const EventCard = ({ event, upcoming }) => (
    <Col lg={6} md={6} sm={12} className="mb-3">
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
              {new Date(event.date).toLocaleDateString()}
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
                src="/123.png"
                alt="Event logo"
                width={50}
                height={50}
                style={{
                  objectFit: "contain",
                  filter: upcoming ? "none" : "grayscale(100%)",
                }}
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

            <div
              className="d-flex align-items-center flex-wrap social-share-group"
              style={{
                gap: isMobile ? "4px" : "8px",
              }}
            >
              <small
                className="fw-semibold text-muted share-label"
                style={{
                  fontSize: isMobile ? "10px" : "13px",
                }}
              >
                Share:
              </small>

              <Button
                variant="light"
                className="social-share whatsapp-share"
                style={{
                  width: isMobile ? "34px" : "20px",
                  height: isMobile ? "34px" : "20px",
                  background: "transparent",
                }}
                onClick={() => handleShare(event, "whatsapp")}
              >
                <Whatsapp size={isMobile ? 13 : 18} />
              </Button>

              <Button
                variant="light"
                className="social-share facebook-share"
                style={{
                  width: isMobile ? "34px" : "20px",
                  height: isMobile ? "34px" : "20px",
                  background: "transparent",
                }}
                onClick={() => handleShare(event, "facebook")}
              >
                <Facebook size={isMobile ? 13 : 18} />
              </Button>

              <Button
                variant="light"
                className="social-share instagram-share"
                style={{
                  width: isMobile ? "34px" : "20px",
                  height: isMobile ? "34px" : "20px",
                  background: "transparent",
                }}
                onClick={() => handleShare(event, "instagram")}
              >
                <Instagram size={isMobile ? 13 : 18} />
              </Button>
            </div>

            <Button
              variant={upcoming ? "success" : "outline-secondary"}
              className="rounded-pill px-3 read-more-btn"
              onClick={() => navigate(`/events/${event._id}`)}
            >
              Read More <ArrowRight className="ms-1" />
            </Button>
          </div>

          {!upcoming && event.champion && (
            <div
              className="champion-card mt-4 p-3 p-md-3"
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: "14px",
                border: "1px solid #e8c766",
                background:
                  "linear-gradient(120deg, #fff8df 0%, #fff0bd 50%, #ffe6a0 100%)",
                boxShadow: "0 4px 14px rgba(190, 145, 35, 0.13)",
              }}
            >
              <div className="d-flex align-items-center gap-3 flex-wrap">
                {/* Trophy icon */}
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "14px",
                    background: "linear-gradient(145deg, #e7b83f, #c58b17)",
                    color: "#fff",
                    boxShadow: "0 3px 8px rgba(160, 110, 10, 0.25)",
                  }}
                >
                  <TrophyFill size={25} />
                </div>

                {/* Champion information */}
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                  <div
                    className="fw-bold mb-1"
                    style={{
                      fontSize: "11px",
                      letterSpacing: "1.5px",
                      color: "#987016",
                    }}
                  >
                    🏆 TOURNAMENT CHAMPION
                  </div>

                  <h5
                    className="fw-bold mb-0"
                    style={{
                      color: "#60430c",
                      fontSize: "clamp(16px, 3vw, 21px)",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {event.champion}
                  </h5>

                  <small style={{ color: "#94702a", fontSize: "12px" }}>
                    Congratulations to the winners!
                  </small>
                </div>

                {/* Winner badge */}
                <Badge
                  className="champion-winner-badge ms-auto"
                  style={{
                    background: "linear-gradient(135deg, #d6a52e, #9b6b0d)",
                    color: "#fff",
                    border: "1px solid #e8c766",
                    padding: "8px 13px",
                    borderRadius: "30px",
                    fontSize: "11px",
                    letterSpacing: "0.5px",
                    whiteSpace: "nowrap",
                  }}
                >
                  <TrophyFill className="me-1" size={11} />
                  WINNER
                </Badge>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
    </Col>
  );

  return (
    <Container fluid className="">
      <div
        className="position-relative d-flex align-items-center gap-2 flex-wrap"
        style={{
          minHeight: "280px",
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.8), rgba(0,0,0,0.35)), url("/events2.jpg")`,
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

          <p className="lead mb-0">
            Explore upcoming tournaments, exciting competitions and memorable
            events from previous years.
          </p>
        </Container>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
          <p className="text-muted mt-3">Loading events...</p>
        </div>
      ) : error ? (
        <Alert variant="danger" className="m-4 text-center">
          {error}
        </Alert>
      ) : (
        <>
          <section className="mb-5 mt-5 p-4" style={{ borderRadius: "20px" }}>
            <div className="d-flex justify-content-between align-items-center flex-wrap mb-4 gap-2">
              <div>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <Calendar2CheckFill size={25} className="text-success" />
                  <h2 className="fw-bold mb-0">Upcoming Events</h2>
                </div>
              </div>

              <Badge bg="success" className="px-3 py-2">
                {upcomingEvents.length} Events · 2027
              </Badge>
            </div>

            {upcomingEvents.length > 0 ? (
              <Row className="g-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} upcoming={true} />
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
                  <EventCard key={event.id} event={event} upcoming={false} />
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
        </>
      )}
    </Container>
  );
}
