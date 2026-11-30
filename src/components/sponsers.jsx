import React from "react";
import { Container, Row, Col, Card, Badge } from "react-bootstrap";

const sponsors = [
  {
    name: "Insaf Market",
    image: "/insaf.png",
    website: "https://insafmarket.fi/",
    description: "Supporting our sports community and helping us grow.",
  },
  {
    name: "Nupelda",
    image: "/nupelda.png",
    website: "https://nupelda.fi/",
    description: "Supporting our activities and community development.",
  },
  {
    name: "Hewad Market",
    image: "/hewad.png",
    website: "https://www.hewadmarket.fi/",
    description: "A valued supporter of our sports activities and events.",
  },
];

export default function Sponsers() {
  return (
    <section className="py-5" style={{ background: "#f3f7f4" }}>
      <Container>
        {/* Heading */}
        <div className="text-center mb-5">
          <Badge bg="success" className="mb-2">
            OUR SUPPORTERS
          </Badge>

          <h2 className="fw-bold">Our Sponsors</h2>

          <p className="text-muted">
            Thank you to our sponsors for supporting cricket, football and our
            community in Tampere.
          </p>
        </div>

        {/* Sponsor Cards */}
        <Row className="g-4 justify-content-center">
          {sponsors.map((sponsor) => (
            <Col sm={6} lg={4} key={sponsor.name}>
              <Card className="official-card border-0 shadow-sm h-100">
                <Card.Body className="text-center p-4 d-flex flex-column align-items-center">
                  {/* Sponsor Logo */}
                  <div
                    className="d-flex align-items-center justify-content-center mb-3"
                    style={{
                      width: "150px",
                      height: "120px",
                      background: "#fff",
                      borderRadius: "15px",
                      padding: "15px",
                    }}
                  >
                    <img
                      src={sponsor.image}
                      alt={sponsor.name}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </div>

                  {/* Sponsor Name */}
                  <h5 className="fw-bold mb-1">{sponsor.name}</h5>

                  <Badge bg="success" className="mb-3">
                    Official Sponsor
                  </Badge>

                  {/* Description */}
                  <p className="text-muted small mb-3">{sponsor.description}</p>

                  {/* Website */}
                  <a
                    href={sponsor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-success btn-sm rounded-pill px-4 mt-auto"
                  >
                    Visit Website
                  </a>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}
