import AuthModal from "./authmodal";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import RBNavbar from "react-bootstrap/Navbar";
import { useNavigate } from "react-router-dom";
import { Container, Modal, NavDropdown } from "react-bootstrap";
import { NavLinks, NavLink, LoginButton } from "../styles/navbar.style";
import {
  LogoutButton,
  NavRight,
  MainNavbar,
  StyledNavDropdown,
} from "../styles/navbar.style";

export default function Navbar() {
  const [showLogin, setShowLogin] = useState(false);
  const [userLoggedIn, setUserLoggedIn] = useState(
    () => !!localStorage.getItem("token") && !!localStorage.getItem("user"),
  );

  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    setUserLoggedIn(true);
    setShowLogin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUserLoggedIn(false);
    setShowLogin(false);

    navigate("/");
  };

  useEffect(() => {
    const handleStorageChange = () => {
      setUserLoggedIn(!!localStorage.getItem("token"));
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  return (
    <>
      <MainNavbar expand="sm" variant="dark" collapseOnSelect>
        <Container className="navbar-container d-flex align-items-center justify-content-between">
          {/* Logo - always visible */}
          <img
            src="/123.png"
            width="65"
            height="65"
            alt="Logo"
            onClick={() => navigate("/")}
            style={{ cursor: "pointer", objectFit: "contain" }}
          />

          {/* Mobile Dashboard / Login / Logout - always visible */}
          <div className="d-flex d-sm-none mobile-nav-actions">
            {userLoggedIn ? (
              <>
                <NavLink forwardedAs={Link} to="/dashboard">
                  Dashboard
                </NavLink>
                <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
              </>
            ) : (
              <LoginButton onClick={() => setShowLogin(true)}>
                Login
              </LoginButton>
            )}
          </div>

          {/* Hamburger */}
          <RBNavbar.Toggle aria-controls="main-navbar-nav" />

          <RBNavbar.Collapse id="main-navbar-nav">
            <NavLinks className="main-nav-links">
              <NavLink forwardedAs={Link} to="/">
                Home
              </NavLink>
              <NavLink forwardedAs={Link} to="/membership">
                Membership
              </NavLink>
              <NavLink forwardedAs={Link} to="/events">
                Events
              </NavLink>
              <NavLink forwardedAs={Link} to="/matches">
                Matches
              </NavLink>
              <NavLink forwardedAs={Link} to="/players">
                Players
              </NavLink>

              <StyledNavDropdown title="Tournaments" id="basic-nav-dropdown">
                <NavDropdown.Item as={Link} to="/teams">
                  Teams
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/shpageeza-fi">
                  Shpageeza - FI
                </NavDropdown.Item>
              </StyledNavDropdown>

              <NavLink forwardedAs={Link} to="/aboutus">
                About
              </NavLink>

              {/* Desktop / iPad actions */}
              <NavRight className="desktop-nav-right d-none d-sm-flex">
                {userLoggedIn ? (
                  <>
                    <NavLink forwardedAs={Link} to="/dashboard">
                      Dashboard
                    </NavLink>
                    <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
                  </>
                ) : (
                  <LoginButton onClick={() => setShowLogin(true)}>
                    Login
                  </LoginButton>
                )}
              </NavRight>
            </NavLinks>
          </RBNavbar.Collapse>
        </Container>
      </MainNavbar>

      <Modal
        show={showLogin}
        onHide={() => setShowLogin(false)}
        dialogClassName="custom-auth-modal"
        centered
      >
        <AuthModal
          onClose={() => setShowLogin(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </Modal>
    </>
  );
}
