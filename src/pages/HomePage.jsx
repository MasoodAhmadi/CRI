import React from "react";
import Events from "../components/events";
import { Row, Col } from "react-bootstrap";
import Contents from "../components/content";
import ScrollToTop from "../components/scroll";
import AboutUs from "../components/aboutus";
import Sponsers from "../components/sponsers";

export default function HomePage() {
  return (
    <div>
      <AboutUs />
      <Events />
      <Contents />
      <Sponsers />
      <ScrollToTop />
    </div>
  );
}
