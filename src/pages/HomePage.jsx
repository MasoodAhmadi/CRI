import React from "react";
import Events from "../components/events";
import { Row, Col } from "react-bootstrap";
import Contents from "../components/content";
import ScrollToTop from "../components/scroll";
import AboutUsCarousel from "../components/aboutuscarousel";
import Sponsers from "../components/sponsers";

export default function HomePage() {
  return (
    <div>
      <Contents />
      <AboutUsCarousel />
      <Events />
      <Sponsers />
      <ScrollToTop />
    </div>
  );
}
