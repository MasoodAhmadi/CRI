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

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const [currentResponse, pastResponse] = await Promise.all([
          fetch(`${API_URL}/api/events/tournaments/current`),
          fetch(`${API_URL}/api/events/tournaments/past`),
        ]);

        const currentData = await currentResponse.json();
        const pastData = await pastResponse.json();

        if (!currentResponse.ok || !currentData.success) {
          throw new Error(
            currentData.message || "Failed to fetch current tournaments",
          );
        }

        if (!pastResponse.ok || !pastData.success) {
          throw new Error(
            pastData.message || "Failed to fetch past tournaments",
          );
        }

        setCurrentEvents(currentData.data || []);
        setPastEvents(pastData.data || []);
      } catch (err) {
        console.error("Event fetching error:", err);
        setError(err.message || "Unable to load tournaments.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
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
