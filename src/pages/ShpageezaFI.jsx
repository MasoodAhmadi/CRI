import React, { useEffect, useState } from "react";

import { GeoAltFill, TrophyFill } from "react-bootstrap-icons";
import PaginationComponent from "../components/pagination";

import {
  Page,
  Hero,
  HeroLabel,
  HeroTitle,
  HeroDescription,
  Tabs,
  Tab,
  Section,
  SectionTitle,
  TournamentCard,
  TournamentHeader,
  PlayerGrid,
  PlayerCard,
  PlayerPhoto,
  PlayerName,
  PlayerMeta,
  Status,
  EmptyState,
  ErrorMessage,
  Count,
  TeamList,
  TeamItem,
} from "../styles/tournaments.style.js";
import { useNavigate, useParams } from "react-router-dom";
const API_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "");

export default function ShpageezaFI() {
  const [activeTab, setActiveTab] = useState("current");
  const navigate = useNavigate();
  const [currentEvents, setCurrentEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [playerPages, setPlayerPages] = useState({});
  const PLAYERS_PER_PAGE = 5;
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWithRetry = async (url, signal, attempts = 3) => {
    let lastError;

    for (let attempt = 0; attempt < attempts; attempt++) {
      if (signal.aborted) {
        throw new DOMException("Request aborted", "AbortError");
      }

      let response;

      try {
        response = await fetch(url, {
          signal,
          cache: "no-store",
        });
      } catch (error) {
        if (signal.aborted || error.name === "AbortError") {
          throw error;
        }

        lastError = error;

        if (attempt === attempts - 1) {
          throw lastError;
        }

        await sleep(1000 * (attempt + 1));
        continue;
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        lastError = new Error(
          result.message || `Server error: ${response.status}`,
        );

        // Retry server errors, but don't retry client errors.
        if (response.status < 500 || attempt === attempts - 1) {
          throw lastError;
        }

        await sleep(1000 * (attempt + 1));
        continue;
      }

      try {
        return await response.json();
      } catch (error) {
        lastError = new Error("The server returned an invalid response.");

        if (attempt === attempts - 1) {
          throw lastError;
        }

        await sleep(1000 * (attempt + 1));
      }
    }

    throw lastError || new Error("Unable to connect to the server.");
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const [currentData, pastData] = await Promise.all([
          fetchWithRetry(
            `${API_URL}/api/events/tournaments/current`,
            controller.signal,
          ),
          fetchWithRetry(
            `${API_URL}/api/events/tournaments/past`,
            controller.signal,
          ),
        ]);

        if (!currentData.success) {
          throw new Error(
            currentData.message || "Failed to fetch current tournaments.",
          );
        }

        if (!pastData.success) {
          throw new Error(
            pastData.message || "Failed to fetch past tournaments.",
          );
        }

        if (controller.signal.aborted) return;

        setCurrentEvents(currentData.data || []);
        setPastEvents(pastData.data || []);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Event fetching error:", err);

        if (!controller.signal.aborted) {
          setError(
            err.message || "Unable to load tournaments. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      controller.abort();
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date to be announced";

    return new Date(date).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getEventLocation = (event) => {
    return (
      event.location?.name || event.location?.city || "Venue to be announced"
    );
  };

  const renderPlayers = (registrations = [], eventId) => {
    if (!registrations.length) {
      return <EmptyState>No registered players yet.</EmptyState>;
    }

    const totalPages = Math.ceil(registrations.length / PLAYERS_PER_PAGE);
    const currentPage = Math.min(playerPages[eventId] || 1, totalPages);
    const startIndex = (currentPage - 1) * PLAYERS_PER_PAGE;

    const visiblePlayers = registrations.slice(
      startIndex,
      startIndex + PLAYERS_PER_PAGE,
    );

    const changePage = (page) => {
      setPlayerPages((prev) => ({
        ...prev,
        [eventId]: page,
      }));
    };

    return (
      <>
        <PlayerGrid>
          {visiblePlayers.map((player, index) => (
            <PlayerCard key={player._id || `${eventId}-${startIndex + index}`}>
              {player.photo ? (
                <PlayerPhoto
                  src={player.photo}
                  alt={player.name || "Player"}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="player-photo-placeholder">
                  <i className="bi bi-person-fill"></i>
                </div>
              )}

              <PlayerName>{player.name || "Unnamed Player"}</PlayerName>

              <PlayerMeta>{player.city || "City not provided"}</PlayerMeta>

              <PlayerMeta>{player.role || "Player"}</PlayerMeta>

              <Status status={player.status}>
                {player.status || "Pending"}
              </Status>
            </PlayerCard>
          ))}
        </PlayerGrid>

        <PaginationComponent
          pageSize={PLAYERS_PER_PAGE}
          itemsCount={registrations.length}
          currentPage={currentPage}
          onPageChange={changePage}
        />
      </>
    );
  };

  const renderTeams = (teams = []) => {
    if (!teams.length) {
      return <EmptyState>No registered teams yet.</EmptyState>;
    }

    return (
      <TeamList>
        {teams.map((team) => (
          <TeamItem key={team._id}>
            <div>
              <strong>{team.teamName}</strong>

              <PlayerMeta>
                Captain: {team.captainName}
                {" · "}
                {team.players?.length || 0} players
              </PlayerMeta>
            </div>

            <Status status={team.status}>{team.status}</Status>
          </TeamItem>
        ))}
      </TeamList>
    );
  };

  const renderEvent = (event, isPast = false) => (
    <TournamentCard key={event._id}>
      <details open={!isPast}>
        <summary>
          <TournamentHeader>
            <div>
              <HeroLabel>
                {event.year || new Date(event.date).getFullYear()} SEASON
              </HeroLabel>

              <SectionTitle>{event.title}</SectionTitle>

              <PlayerMeta>
                <GeoAltFill className="me-2 mb-1" color="#eb1010" />
                {getEventLocation(event)}
              </PlayerMeta>
            </div>

            {isPast ? (
              <Status status="Approved">Completed</Status>
            ) : (
              <Status status="Approved">Registration Open</Status>
            )}
          </TournamentHeader>
        </summary>

        <PlayerMeta>
          Tournament:{" "}
          <strong>
            {formatDate(event.date)}
            {" – "}
            {formatDate(event.endDate)}
          </strong>
        </PlayerMeta>

        {!isPast && (
          <PlayerMeta>
            Registration closes:{" "}
            <strong>{formatDate(event.registrationClosesAt)}</strong>
          </PlayerMeta>
        )}
        <PlayerMeta>
          Tournament:{" "}
          <strong>
            {formatDate(event.date)}
            {" – "}
            {formatDate(event.endDate)}
          </strong>
        </PlayerMeta>

        {isPast && event.champion && (
          <div
            className="shpageeza-champion-card"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "16px",
              margin: "18px 0",
              borderRadius: "14px",
              border: "1px solid #e8c766",
              background:
                "linear-gradient(120deg, #fff8df 0%, #fff0bd 55%, #ffe6a0 100%)",
              boxShadow: "0 4px 14px rgba(190, 145, 35, 0.13)",
              flexWrap: "wrap",
            }}
          >
            {/* Trophy icon */}
            <div
              style={{
                width: "50px",
                height: "50px",
                minWidth: "50px",
                borderRadius: "14px",
                background: "linear-gradient(145deg, #e7b83f, #9b6b0d)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrophyFill size={25} />
            </div>

            {/* Champion details */}
            <div style={{ flex: "1", minWidth: "120px" }}>
              <div
                style={{
                  color: "#987016",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "1.4px",
                  marginBottom: "4px",
                }}
              >
                TOURNAMENT CHAMPION
              </div>

              <div
                style={{
                  color: "#60430c",
                  fontSize: "20px",
                  fontWeight: "800",
                  overflowWrap: "anywhere",
                }}
              >
                {event.champion}
              </div>

              <small style={{ color: "#94702a" }}>
                Congratulations to the champions!
              </small>
            </div>

            {/* Winner badge */}
            <span
              style={{
                background: "linear-gradient(135deg, #d6a52e, #9b6b0d)",
                color: "#fff",
                padding: "7px 13px",
                borderRadius: "30px",
                fontSize: "11px",
                fontWeight: "800",
                whiteSpace: "nowrap",
              }}
            >
              <TrophyFill size={11} className="me-1" />
              WINNER
            </span>
          </div>
        )}

        <Count>
          {event.playerRegistrations?.length || 0} registered players
          {" · "}
          {event.teamRegistrations?.length || 0} registered teams
        </Count>

        <div className="registered-players-heading">
          <SectionTitle>Registered Players</SectionTitle>
          <button
            type="button"
            className="view-all-players-btn"
            onClick={() => navigate(`/events/${event._id}/playerlist`)}
          >
            <span className="players-btn-icon">
              <i className="bi bi-people-fill"></i>
            </span>

            <span>View All Players</span>

            <i className="bi bi-arrow-up-right players-btn-arrow"></i>
          </button>
        </div>

        {renderPlayers(event.playerRegistrations, event._id)}
        <SectionTitle>Registered Teams</SectionTitle>
        {renderTeams(event.teamRegistrations)}
      </details>
    </TournamentCard>
  );

  return (
    <Page>
      <Hero>
        <HeroLabel>SHAPGEEZA CRICKET</HeroLabel>

        <HeroTitle>Tournament Registrations</HeroTitle>

        <HeroDescription>
          Discover tournaments accepting registrations, view registered players
          and teams, and explore previous seasons.
        </HeroDescription>
      </Hero>

      <Tabs>
        <Tab
          $active={activeTab === "current"}
          onClick={() => setActiveTab("current")}
        >
          Current Registration
        </Tab>

        <Tab
          $active={activeTab === "past"}
          onClick={() => setActiveTab("past")}
        >
          Past Tournaments
        </Tab>
      </Tabs>

      {loading && <EmptyState>Loading tournament registrations...</EmptyState>}

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!loading && !error && activeTab === "current" && (
        <Section>
          {!currentEvents.length ? (
            <EmptyState>
              There are currently no tournaments accepting registrations.
            </EmptyState>
          ) : (
            currentEvents.map((event) => renderEvent(event))
          )}
        </Section>
      )}

      {!loading && !error && activeTab === "past" && (
        <Section>
          {!pastEvents.length ? (
            <EmptyState>No completed tournaments are available yet.</EmptyState>
          ) : (
            pastEvents.map((event) => renderEvent(event, true))
          )}
        </Section>
      )}
    </Page>
  );
}
