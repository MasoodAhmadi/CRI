import React, { useState } from "react";
import { Col, Alert, Modal } from "react-bootstrap";
import Accordations from "../components/accordation";
import { ToastContainer, toast } from "react-toastify";
import PrivacyandTerms from "../components/privacyandterms";
import { InfoCircleFill, PersonBadgeFill, Phone } from "react-bootstrap-icons";
import { Form, Button, Container, Row } from "react-bootstrap";

export default function MembershipPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    role: "",
    jerseyNumber: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.name) newErrors.name = "Name is required";
    if (!form.email) newErrors.email = "Email is required";
    if (!form.phone) newErrors.phone = "phone number is required";
    if (!form.city) newErrors.city = "City is required";
    if (!form.role) newErrors.role = "Player role is required";

    if (
      form.jerseyNumber === "" ||
      !Number.isInteger(Number(form.jerseyNumber)) ||
      Number(form.jerseyNumber) < 0
    ) {
      newErrors.jerseyNumber = "Enter a valid jersey number";
    }
    if (!acceptedTerms) newErrors.terms = "You must agree to the terms";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setSubmitted(false);

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        role: form.role,
        jerseyNumber: Number(form.jerseyNumber),
      };

      if (!import.meta.env.VITE_BACKEND_URL) {
        throw new Error("Backend URL is not configured.");
      }

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL.replace(/\/$/, "")}/api/players`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      // Read response safely, even if the server returns HTML
      const responseText = await response.text();

      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Server returned an invalid response (HTTP ${response.status}). Check your backend deployment.`,
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || `Registration failed (HTTP ${response.status})`,
        );
      }

      setMessage(
        data.message ||
          "Registration submitted successfully. Waiting for approval.",
      );

      setSubmitted(true);

      setForm({
        name: "",
        email: "",
        phone: "",
        city: "",
        role: "",
        jerseyNumber: "",
      });

      setErrors({});

      toast.success("Registration submitted successfully!", {
        position: "bottom-left",
        autoClose: 3000,
      });
    } catch (err) {
      console.error("Player registration error:", err);
      setMessage(err.message || "Something went wrong.");
      setSubmitted(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <Container className="my-3">
        <Row
          className="text-white py-4 mb-4"
          style={{ borderRadius: "8px", background: "#232323" }}
        >
          <Col className="text-center">
            <div className="d-flex align-items-center justify-content-center gap-2">
              <h1 className="display-3 mb-0">Membership</h1>

              <PersonBadgeFill
                size={55}
                style={{
                  fill: "#1a8307",
                  color: "#f5f5f5",
                  filter:
                    "drop-shadow(2px 0 #000000) drop-shadow(-2px 0 #000000)",
                }}
              />
            </div>

            <p className="mt-3 mb-0 text-light">
              Membership is exclusively open to members of the Afghan community
              living in Hervanta, Tampere, Finland.
            </p>
          </Col>
        </Row>

        <Row className="justify-content-center">
          <Col md={4}>
            <div className="card p-3 text-center">
              <h5 className="fw-bold d-flex align-items-center gap-2">
                <InfoCircleFill className="text-success" />
                Important Community Updates
              </h5>
              <Accordations />
            </div>
          </Col>
          <Col md={7}>
            <div className="card p-3">
              <Container className="mt-4">
                {submitted && <Alert variant="success">{message}</Alert>}

                <ToastContainer />

                <Form noValidate onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          isInvalid={!!errors.name}
                          style={{ backgroundColor: "#e8edea" }}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.name}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          isInvalid={!!errors.email}
                          style={{ backgroundColor: "#e8edea" }}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.email}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>phone Number*</Form.Label>
                        <Form.Control
                          type="text"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          isInvalid={!!errors.phone}
                          style={{ backgroundColor: "#e8edea" }}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.phone}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>City*</Form.Label>
                        <Form.Control
                          type="text"
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          isInvalid={!!errors.city}
                          style={{ backgroundColor: "#e8edea" }}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.city}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Select
                          name="role"
                          value={form.role}
                          onChange={handleChange}
                        >
                          <option value="">Select Player Role</option>
                          <option value="Batter">Batter</option>
                          <option value="Bowler">Bowler</option>
                          <option value="All-rounder">All-rounder</option>
                          <option value="Wicketkeeper">Wicketkeeper</option>
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          {errors.role}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Jersey Number*</Form.Label>
                        <Form.Control
                          type="number"
                          name="jerseyNumber"
                          value={form.jerseyNumber}
                          onChange={handleChange}
                          placeholder="Enter jersey number"
                          min="0"
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.jerseyNumber}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="mb-3">
                    <Button
                      variant="outline-primary"
                      onClick={() => setShowTermsModal(true)}
                      style={{
                        backgroundColor: isHovered ? "#28a745" : "transparent",
                        color: "#000000",
                        padding: "12px 24px",
                        border: "2px solid #28a745",
                        borderRadius: "8px",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        transform: isHovered
                          ? "translateY(-3px)"
                          : "translateY(0)",
                        boxShadow: isHovered
                          ? "0 6px 15px rgba(0,0,0,0.2)"
                          : "2px 2px 5px rgba(0,0,0,0.1)",
                      }}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(false)}
                    >
                      Terms and Conditions
                    </Button>
                  </div>

                  {message && !submitted && (
                    <Alert variant="danger">{message}</Alert>
                  )}

                  <Button
                    type="submit"
                    disabled={loading || !acceptedTerms}
                    style={{
                      backgroundColor: "#28a745",
                      borderColor: "#28a745",
                      color: "#000",
                      width: "220px",
                      display: "block",
                      margin: "0 auto",
                    }}
                  >
                    {loading ? "Registering..." : "Register Now"}
                  </Button>
                </Form>

                <Modal
                  show={showTermsModal}
                  onHide={() => setShowTermsModal(false)}
                  centered
                  size="lg"
                >
                  <PrivacyandTerms
                    setShowTermsModal={setShowTermsModal}
                    setAcceptedTerms={setAcceptedTerms}
                    acceptedTerms={acceptedTerms}
                  />
                </Modal>
              </Container>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
