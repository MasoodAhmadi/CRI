import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { BackLink, ClosedMessage } from "../styles/eventRegistration.style";
import { Message, Loading } from "../styles/eventRegistration.style";
import { Input, Select, SubmitButton } from "../styles/eventRegistration.style";
import { Form, FieldGrid, Field } from "../styles/eventRegistration.style";
import { InfoItem, Label } from "../styles/eventRegistration.style";
import { Description, EventInfo } from "../styles/eventRegistration.style";
import { Eyebrow, Title } from "../styles/eventRegistration.style";
import { Page, Container, Header } from "../styles/eventRegistration.style";
import { FormDescription } from "../styles/eventRegistration.style";
import { FormCard, FormTitle } from "../styles/eventRegistration.style";

const API_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "");

const initialForm = {
  name: "",
  email: "",
  phone: "",
  city: "",
  role: "",
  jerseyNumber: "",
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const EventRegistration = () => {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoPublicId, setPhotoPublicId] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/events/${id}`);

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(result.message || "Unable to load tournament.");
        }

        const eventData =
          result.data?.event || result.data || result.event || result;

        if (!eventData?._id) {
          throw new Error("Tournament information was not found.");
        }

        setEvent(eventData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id]);

  const registrationOpen =
    event?.registrationStatus === "open" &&
    !["completed", "cancelled"].includes(event?.status);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };
  const uploadPlayerPhoto = async (file) => {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be smaller than 5MB.");
      return;
    }

    try {
      setUploadingPhoto(true);
      setError("");

      const uploadData = new FormData();

      uploadData.append("file", file);
      uploadData.append(
        "upload_preset",
        import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
      );
      uploadData.append("folder", "shpageeza/tournament-players");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: uploadData,
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Photo upload failed.");
      }

      setPhoto(result.secure_url);
      setPhotoPreview(result.secure_url);
      setPhotoPublicId(result.public_id);
    } catch (error) {
      setError(error.message || "Unable to upload photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!registrationOpen) {
      setError("Player registration is currently closed.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      let photoUrl = "";
      let photoPublicId = "";

      // Submit registration to backend.
      const response = await fetch(
        `${API_URL}/api/events/${id}/register/player`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            city: form.city.trim(),
            role: form.role,
            jerseyNumber: form.jerseyNumber,
            photo: photo || "",
            photoPublicId: photoPublicId || "",
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Player registration failed.");
      }

      setSuccess(result.message || "Your registration was successful!");

      setForm(initialForm);
      setPhoto("");
      setPhotoPreview("");
      setPhotoPublicId("");
    } catch (err) {
      setError(err.message || "Unable to submit registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be smaller than 5MB.");
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  if (loading) {
    return (
      <Page>
        <Loading>Loading tournament information...</Loading>
      </Page>
    );
  }

  if (!event) {
    return (
      <Page>
        <Container>
          <Message type="error">{error || "Tournament not found."}</Message>
          <BackLink href="/events">Back to events</BackLink>
        </Container>
      </Page>
    );
  }

  return (
    <Page>
      <Container>
        <Header>
          <Eyebrow>SHAPGEEZA CRICKET</Eyebrow>

          <Title>Player Registration</Title>

          <Description>
            Register as an individual player for the tournament. Complete the
            form below to submit your application.
          </Description>
        </Header>

        <EventInfo>
          <div>
            <Eyebrow>TOURNAMENT</Eyebrow>
            <h2>{event.title}</h2>

            <p>{event.description}</p>
          </div>

          <FieldGrid>
            <InfoItem>
              <span>Start date</span>
              <strong>{formatDate(event.date)}</strong>
            </InfoItem>

            <InfoItem>
              <span>End date</span>
              <strong>{formatDate(event.endDate)}</strong>
            </InfoItem>

            <InfoItem>
              <span>Location</span>
              <strong>
                {event.location?.name ||
                  event.location?.city ||
                  "Not specified"}
              </strong>
            </InfoItem>

            <InfoItem>
              <span>Registration</span>
              <strong>{registrationOpen ? "Open" : "Closed"}</strong>
            </InfoItem>
          </FieldGrid>
        </EventInfo>

        <FormCard>
          <FormTitle>Your information</FormTitle>

          <FormDescription>
            Enter your personal details. All fields are required except your
            jersey number.
          </FormDescription>

          {!registrationOpen ? (
            <ClosedMessage>
              Registration for this tournament is currently closed.
            </ClosedMessage>
          ) : (
            <Form onSubmit={handleSubmit}>
              <FieldGrid>
                <Field>
                  <Label htmlFor="name">Full name *</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </Field>

                <Field>
                  <Label htmlFor="email">Email address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="example@email.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    maxLength={150}
                    required
                  />
                </Field>

                <Field>
                  <Label htmlFor="phone">Phone number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+93 700 000 000"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    maxLength={30}
                    required
                  />
                </Field>

                <Field>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Enter your city"
                    value={form.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                    maxLength={100}
                    required
                  />
                </Field>

                <Field>
                  <Label htmlFor="role">Playing position *</Label>
                  <Select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your position</option>
                    <option value="Batter">Batter</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-rounder">All-rounder</option>
                    <option value="Wicketkeeper">Wicketkeeper</option>
                  </Select>
                </Field>

                <Field>
                  <Label htmlFor="jerseyNumber">Jersey number (optional)</Label>
                  <Input
                    id="jerseyNumber"
                    name="jerseyNumber"
                    type="number"
                    placeholder="e.g. 18"
                    min="1"
                    max="999"
                    value={form.jerseyNumber}
                    onChange={handleChange}
                  />
                </Field>

                <Field>
                  {/* <Label htmlFor="photo">Player Photo (Optional)</Label> */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold mb-2">
                      Player Photo
                      <span className="text-muted fw-normal ms-1">
                        (Optional)
                      </span>
                    </label>

                    {photo ? (
                      <div className="player-photo-preview">
                        <div className="player-photo-avatar">
                          <img src={photo} alt="Player preview" />
                        </div>

                        <div className="player-photo-info">
                          <h6 className="mb-1">Photo ready</h6>
                          <p className="text-muted small mb-3">
                            Your player profile photo is ready.
                          </p>

                          <div className="d-flex flex-wrap gap-2">
                            <label className="btn btn-primary btn-sm mb-0">
                              <i className="bi bi-arrow-repeat me-1"></i>
                              Replace Photo
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                disabled={uploadingPhoto}
                                onChange={(e) => {
                                  uploadPlayerPhoto(e.target.files?.[0]);
                                  e.target.value = "";
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => {
                                setPhoto("");
                                setPhotoPublicId("");
                              }}
                              disabled={uploadingPhoto}
                            >
                              <i className="bi bi-trash3 me-1"></i>
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="player-photo-check">
                          <i className="bi bi-check-lg"></i>
                        </div>
                      </div>
                    ) : (
                      <label
                        className={`player-upload-zone ${
                          isDragging ? "drag-active" : ""
                        } ${uploadingPhoto ? "uploading" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (!uploadingPhoto) setIsDragging(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);

                          if (!uploadingPhoto) {
                            uploadPlayerPhoto(e.dataTransfer.files?.[0]);
                          }
                        }}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          disabled={uploadingPhoto}
                          onChange={(e) => {
                            uploadPlayerPhoto(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />

                        <div className="player-upload-icon">
                          <i
                            className={`bi ${
                              uploadingPhoto
                                ? "bi-cloud-arrow-up"
                                : "bi-person-bounding-box"
                            }`}
                          ></i>
                        </div>

                        <h6 className="mt-3 mb-2">
                          {uploadingPhoto
                            ? "Uploading your photo..."
                            : isDragging
                              ? "Drop your photo here"
                              : "Upload player photo"}
                        </h6>

                        <p className="text-muted small mb-3">
                          Drag and drop your image here, or{" "}
                          <span className="upload-browse">browse files</span>
                        </p>

                        <div className="upload-file-info">
                          <span>
                            <i className="bi bi-image me-1"></i> JPG, PNG, WEBP
                          </span>
                          <span>Maximum 5 MB</span>
                        </div>

                        {uploadingPhoto && (
                          <div className="upload-progress">
                            <div className="upload-progress-bar"></div>
                          </div>
                        )}
                      </label>
                    )}
                  </div>

                  {/* <input
                    id="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                  />

                  <small>JPG, PNG or WebP. Maximum size: 5MB.</small>

                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="Player preview"
                      width="120"
                      height="120"
                      style={{
                        objectFit: "cover",
                        borderRadius: "10px",
                        marginTop: "12px",
                      }}
                    />
                  )} */}
                </Field>
              </FieldGrid>

              {error && (
                <Message type="error" role="alert">
                  {error}
                </Message>
              )}

              {success && (
                <Message type="success" role="status">
                  {success}
                </Message>
              )}

              <SubmitButton type="submit" disabled={submitting}>
                {submitting
                  ? "Submitting registration..."
                  : "Register as a player"}
              </SubmitButton>

              <small>Your registration will be submitted for review.</small>
            </Form>
          )}

          {error && !registrationOpen && (
            <Message type="error" role="alert">
              {error}
            </Message>
          )}
        </FormCard>
      </Container>
    </Page>
  );
};

export default EventRegistration;
