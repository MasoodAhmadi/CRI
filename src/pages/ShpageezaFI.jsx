import React, { useEffect, useState } from "react";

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

const API_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "");

export default function ShpageezaFI() {
  const [activeTab, setActiveTab] = useState("current");

  const [currentEvents, setCurrentEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);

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

  const renderPlayers = (registrations = []) => {
    if (!registrations.length) {
      return <EmptyState>No registered players yet.</EmptyState>;
    }

    return (
      <PlayerGrid>
        {registrations.map((player, index) => (
          <PlayerCard key={player._id || index}>
            <PlayerName>{player.name}</PlayerName>

            <PlayerMeta>
              #{player.jerseyNumber ?? "—"} ·{" "}
              {player.city || "City not provided"}
            </PlayerMeta>

            <PlayerMeta>{player.role || "Player"}</PlayerMeta>

            <Status status={player.status}>{player.status || "Pending"}</Status>
          </PlayerCard>
        ))}
      </PlayerGrid>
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

              <PlayerMeta>{getEventLocation(event)}</PlayerMeta>
            </div>

            {isPast ? (
              <Status status="Approved">Completed</Status>
            ) : (
              <Status status="Approved">Registration Open</Status>
            )}
          </TournamentHeader>
        </summary>

        <PlayerMeta>
          Tournament: {formatDate(event.date)}
          {" – "}
          {formatDate(event.endDate)}
        </PlayerMeta>

        {!isPast && (
          <PlayerMeta>
            Registration closes: {formatDate(event.registrationClosesAt)}
          </PlayerMeta>
        )}

        <Count>
          {event.playerRegistrations?.length || 0} registered players
          {" · "}
          {event.teamRegistrations?.length || 0} registered teams
        </Count>

        <SectionTitle>Registered Players</SectionTitle>
        {renderPlayers(event.playerRegistrations)}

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
