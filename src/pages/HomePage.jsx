import React from "react";
import Events from "../components/events";
import Contents from "../components/content";
import ScrollToTop from "../components/scroll";
import AboutUs from "../components/aboutus";
import Sponsers from "../components/sponsers";

export default function HomePage() {
  return (
    <>
      <main id="main-content">
        <AboutUs />
        <Events />
        <Contents />
        <Sponsers />
      </main>

      <ScrollToTop />
    </>
  );
}
