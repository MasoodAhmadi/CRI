import React from "react";
import Carousels from "./carousel";
import useWindowSize from "../utils/useWindowsSize";
import { Container, Row, Col } from "react-bootstrap";
import { AboutUsCarouselContainer } from "../styles/carousel.style";

export default function AboutUs() {
  const size = useWindowSize();

  return (
    <Container className="py-1 px-0">
      <AboutUsCarouselContainer id="about">
        <Container fluid className="py-4 px-0">
          <Row className="about-row g-3">
            <Col xs={6} className="about-column">
              <div className="about-carousel">
                <Carousels size={size} />
              </div>
            </Col>
            <Col xs={6} className="about-column">
              <div className="about-text">
                <h2 className="fw-bold text-dark mb-3">
                  AFGHANISTAN SPORTS ASSOCIATION
                </h2>
                <h3 className="accessible-success mb-3">Tampere, Finland</h3>{" "}
                <p className="text-bold mb-3 accessible-muted">
                  The Afghanistan Sports Association in Tampere, Finland, is a
                  community-driven organization run by Afghans living in
                  Tampere. We bring people together through cricket and
                  football, promoting teamwork, friendship, healthy living and
                  Afghan sporting culture while encouraging young talent.
                </p>
                <p>
                  <strong>🏏 Cricket:</strong> Matches, training sessions,
                  tournaments and community cricket activities.
                </p>
                <p>
                  <strong>⚽ Football:</strong> Friendly matches, competitions
                  and opportunities for players.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </AboutUsCarouselContainer>
    </Container>
  );
}
