import React from "react";
import { Button, Col, Container, Row } from "react-bootstrap";
import { EnvelopeFill, GeoAltFill, TelephoneFill } from "react-bootstrap-icons";

export default function Footer() {
  const theme = {
    colors: {
      primary: "#343a40",
      textLight: "#f8f9fa",
    },
  };
  return (
    <section className="about-contact">
      <Container>
        <div className="text-center text-white">
          <h2 className="fw-bold">Together for Afghan Cricket</h2>
          <p className="lead">
            Supporting our players, developing our talent and building the
            future of cricket in Afghanistan.
          </p>
        </div>

        <Row className="g-4 mt-3 text-white justify-content-center">
          <Col md={4}>
            <div className="contact-item">
              <GeoAltFill size={25} />
              <h3 className="fw-bold mt-2">Address</h3>{" "}
              <p className="small mb-0">
                Kuusikkopuiston hiekkakenttä, Tampere, Finland
              </p>
            </div>
          </Col>

          <Col md={4}>
            <div className="contact-item">
              <EnvelopeFill size={25} />
              <h3 className="fw-bold mt-2">Email</h3>
              <a
                href="mailto:info@afghanistansportassociation.fi"
                className="small mb-0 text-white"
              >
                info@afghanistansportassociation.fi
              </a>
            </div>
          </Col>

          <Col md={4}>
            <div className="contact-item">
              <TelephoneFill size={25} />
              <h3 className="fw-bold mt-2">Telephone</h3>
              <p className="mb-0">+358 (0) 404040404</p>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
