import React from "react";
import { Container, Row, Col, Card, Badge } from "react-bootstrap";
import {
  TrophyFill,
  PeopleFill,
  Globe2,
  AwardFill,
} from "react-bootstrap-icons";

const heroImage =
  "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1800&q=85";

const officials = [
  {
    name: "Abdul Wahid Mamond",
    role: "Chairman",
    description:
      "Oversees the board's strategic direction and governance of Afghan cricket.",
    image: "",
  },
  {
    name: "Haji Harakat ",
    role: "Chief Executive Officer",
    description:
      "Responsible for the overall management and operations of the Afghanistan Cricket Board.",
    image: "",
  },
  {
    name: "Suliman Mullah",
    role: "Board Member & Selection Committee Member",
    description:
      "Oversees player selection and contributes to the team's selection process.",
    image: "",
  },
  {
    name: "Samim Momand",
    role: "Cricket Manager",
    description: "Responsible for cricket management and related activities.",
    image: "",
  },
];

const milestones = [
  {
    year: "2013",
    title: "Foundation",
    description: "The Afghanistan Cricket Team was established at Tampere.",
  },
  {
    year: "2018",
    title: "SACC2018 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2018 tournament held in Hervanta, Tampere.",
  },
  {
    year: "2019",
    title: "SACC2019 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2019 tournament held in Hervanta, Tampere.",
  },
  {
    year: "2023",
    title: "SACC2023 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2023 tournament held in Hervanta, Tampere.",
  },
  {
    year: "2024",
    title: "SACC2024 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2024 tournament held in Hervanta, Tampere.",
  },
  {
    year: "2025",
    title: "SACC2025 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2025 tournament held in Hervanta, Tampere.",
  },
  {
    year: "2026",
    title: "SACC2026 tournament -Hervanta, Tampere",
    description:
      "Afghanistan Team participated in the SACC2026 tournament held in Hervanta, Tampere.",
  },
];

const activities = [
  {
    icon: <TrophyFill />,
    title: "Domestic Competitions",
    description:
      "Practice matches and local tournaments between teams in Tampere.",
  },
  {
    icon: <Globe2 />,
    title: "South Asian Cricket Council (SACC)",
    description:
      "Competing in and contributing to the South Asian Cricket tournaments in Hervanta, Tampere.",
  },
  {
    icon: <PeopleFill />,
    title: "Youth Development",
    description:
      "Supporting young players through activities, talent identification and development programs.",
  },
  {
    icon: <AwardFill />,
    title: "Other Tournaments",
    description:
      "Participating in various tournaments and competitions to promote cricket in Tampere.",
  },
];

export default function AboutUsPage() {
  return (
    <div className="about-page">
      {/* HERO SECTION */}
      <section
        className="about-hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="about-hero-overlay">
          <Container>
            <Badge bg="success" className="mb-3 px-3 py-2">
              AFGHANISTAN SPORTS ASSOCIATION
            </Badge>

            <h2 className="display-3 fw-bold">
              Afghanistan Sports Association Tampere, Finland
            </h2>

            <p className="lead mt-3">
              Celebrating our journey, inspiring future generations and bringing
              the Afghans together through cricket and football.
            </p>
          </Container>
        </div>
      </section>

      <section className="about-section">
        <Container>
          <Row className="align-items-center g-4">
            <Col lg={6}>
              <Badge bg="success" className="mb-3">
                WHO WE ARE
              </Badge>

              <h2 className="fw-bold mb-3">
                Afghanistan Sports Association - Tampere, Finland
              </h2>

              <p>
                The Afghanistan Sports Association is a community driven sports
                organization bringing people together through cricket and
                football activities in Tampere, Finland.
              </p>

              <p>
                We organize sports activities, friendly matches, training
                sessions and tournaments, creating opportunities for players of
                all ages and skill levels to participate and develop their
                abilities.
              </p>

              <p>
                Our mission is to promote teamwork, friendship, healthy living
                and community spirit while making sports accessible and
                enjoyable for everyone in Tampere.
              </p>
            </Col>

            <Col lg={6}>
              <img
                src="https://images.unsplash.com/photo-1636452089599-56a0dc26b4f2?auto=format&fit=crop&w=1000&q=85"
                alt="Aerial view of Tampere city centre, Finland"
                className="img-fluid rounded-4 shadow about-intro-image"
                loading="lazy"
              />
              <small className="text-muted d-block mt-2">
                Photo: Frans Leivo / Unsplash
              </small>
            </Col>
          </Row>
        </Container>
      </section>
      <section className="about-section about-light">
        <Container>
          <div className="text-center mb-5">
            <Badge bg="success" className="mb-2">
              OUR JOURNEY
            </Badge>
            <h2 className="fw-bold">History and Tournament Participation</h2>
            <p className="text-muted">
              Important milestones in the development of Afghan cricket in
              Finland.
            </p>
          </div>

          <Row className="g-4">
            {milestones.map((item) => (
              <Col md={6} lg={3} key={item.year}>
                <Card className="milestone-card h-100 border-0 shadow-sm">
                  <Card.Body className="p-4">
                    <h2 className="text-success fw-bold">{item.year}</h2>
                    <h5 className="fw-bold">{item.title}</h5>
                    <p className="text-muted mb-0">{item.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* LEADERSHIP */}
      <section className="about-section about-light">
        <Container>
          <div className="text-center mb-5">
            <Badge bg="success" className="mb-2">
              LEADERSHIP
            </Badge>
            <h2 className="fw-bold">Our Officials and Management</h2>
            <p className="text-muted">
              The leadership and management team supporting Afghan cricket in
              Tampere, Finland.
            </p>
          </div>

          <Row className="g-4 justify-content-center">
            {officials.map((person) => (
              <Col sm={6} lg={4} key={person.name}>
                <Card className="official-card border-0 shadow-sm h-100">
                  <Card.Body className="text-center p-4">
                    <div className="official-avatar mx-auto mb-3">
                      <PeopleFill size={35} />
                    </div>

                    <h5 className="fw-bold mb-1">{person.name}</h5>

                    <Badge bg="success" className="mb-3">
                      {person.role}
                    </Badge>

                    <p className="text-muted small mb-0">
                      {person.description}
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="about-section">
        <Container>
          <div className="text-center mb-5">
            <Badge bg="success" className="mb-2">
              WHAT WE DO
            </Badge>
            <h2 className="fw-bold">Our Cricket Activities in Tampere</h2>
            <p className="text-muted">
              Developing cricket at every level across Finland.
            </p>
          </div>

          <Row className="g-4">
            {activities.map((activity) => (
              <Col md={6} lg={3} key={activity.title}>
                <Card className="activity-card border-0 shadow-sm h-100">
                  <Card.Body className="p-4">
                    <div className="activity-icon mb-3">{activity.icon}</div>

                    <h5 className="fw-bold">{activity.title}</h5>

                    <p className="text-muted small mb-0">
                      {activity.description}
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* DOMESTIC TOURNAMENTS */}
      <section className="about-section about-light">
        <Container>
          <div className="text-center mb-5">
            <Badge bg="success" className="mb-2">
              COMPETITIONS
            </Badge>
            <h2 className="fw-bold">Domestic Cricket Structure</h2>
            <p className="text-muted">
              Major competitions that help develop Afghan cricket talent.
            </p>
          </div>

          <Row className="g-3">
            {[
              "Shpageeza Cricket League",
              "Weekly Cricket Matches",
              "Participatory in various Cricket Tournaments",
              "Provincial Cricket Competitions",
            ].map((name) => (
              <Col md={6} lg={4} key={name}>
                <div className="competition-item">
                  <TrophyFill className="text-success me-3" />
                  <span className="fw-semibold">{name}</span>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </div>
  );
}
