import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "");

export default function TournamentPlayers() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchWithRetry = async (url, options = {}, maxRetries = 3) => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, options);

        const shouldRetry =
          response.status === 408 ||
          response.status === 429 ||
          response.status >= 500;

        if (!shouldRetry || attempt === maxRetries) {
          return response;
        }
      } catch (error) {
        if (error.name === "AbortError" || attempt === maxRetries) {
          throw error;
        }
      }

      // Exponential backoff: 500ms, 1s, 2s
      await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => {
            options.signal?.removeEventListener("abort", handleAbort);
            resolve();
          },
          500 * 2 ** attempt,
        );

        const handleAbort = () => {
          clearTimeout(timer);
          reject(new DOMException("Request aborted", "AbortError"));
        };

        if (options.signal?.aborted) {
          handleAbort();
        } else {
          options.signal?.addEventListener("abort", handleAbort, {
            once: true,
          });
        }
      });
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchEventPlayers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetchWithRetry(`${API_URL}/api/events/${id}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load tournament.");
        }

        const eventData = result.data || result;

        if (!eventData?._id) {
          throw new Error("Invalid tournament data received.");
        }

        setEvent(eventData);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Player list error:", err);
          setError(err.message || "Unable to load player list.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEventPlayers();

    return () => controller.abort();
  }, [id]);

  const players = event?.playerRegistrations || [];

  const filteredPlayers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return players;

    return players.filter((player) =>
      [player.name, player.city, player.role, player.jerseyNumber]
        .filter((value) => value !== null && value !== undefined)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [players, search]);

  if (loading) {
    return (
      <div className="event-player-page">
        <div className="player-list-message">
          <div className="player-list-spinner"></div>
          <p>Loading tournament players...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="event-player-page">
        <div className="player-list-message player-list-error">
          <i className="bi bi-exclamation-circle"></i>
          <h3>Unable to load players</h3>
          <p>{error || "Tournament not found."}</p>
          <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <main className="event-player-page">
      <div className="event-player-container">
        <button className="player-back-button" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left"></i>
          Back to tournaments
        </button>

        <section className="player-list-hero">
          <div>
            <span className="player-list-eyebrow">TOURNAMENT REGISTRATION</span>

            <h1>{event.title}</h1>

            <p>
              Registered players for this tournament. View the player roster
              below.
            </p>
          </div>

          <div className="player-total-card">
            <i className="bi bi-people-fill"></i>
            <strong>{players.length}</strong>
            <span>Registered Players</span>
          </div>
        </section>

        <section className="player-sheet">
          <div className="player-sheet-header">
            <div>
              <h2>Player Roster</h2>
              <p>
                {filteredPlayers.length} of {players.length} players
              </p>
            </div>

            <div className="player-search">
              <i className="bi bi-search"></i>
              <input
                type="search"
                placeholder="Search players..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>

          {filteredPlayers.length === 0 ? (
            <div className="player-list-empty">
              <i className="bi bi-person-lines-fill"></i>
              <h3>
                {players.length
                  ? "No players found"
                  : "No registered players yet"}
              </h3>
              <p>
                {players.length
                  ? "Try another search term."
                  : "Players registered for this tournament will appear here."}
              </p>
            </div>
          ) : (
            <div className="player-table-wrapper">
              <table className="player-table">
                <thead>
                  <tr>
                    <th className="player-number-column">#</th>
                    <th>PLAYER</th>
                    <th>JERSEY</th>
                    <th>CITY</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPlayers.map((player, index) => (
                    <tr key={player._id || `${player.name}-${index}`}>
                      <td className="player-row-number">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td>
                        <div className="player-name-cell">
                          {player.photo ? (
                            <img
                              src={player.photo}
                              alt={player.name}
                              className="player-list-avatar"
                            />
                          ) : (
                            <div className="player-list-avatar player-avatar-placeholder">
                              <i className="bi bi-person-fill"></i>
                            </div>
                          )}

                          <strong>{player.name || "Unnamed Player"}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="player-jersey">
                          #{player.jerseyNumber ?? "—"}
                        </span>
                      </td>

                      <td>{player.city || "—"}</td>

                      <td>{player.role || "Player"}</td>

                      <td>
                        <span
                          className={`player-status ${(
                            player.status || "Pending"
                          ).toLowerCase()}`}
                        >
                          {player.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="player-sheet-footer">
            <span>
              <i className="bi bi-info-circle me-1"></i>
              Official tournament registration list
            </span>
            <span>{event.title}</span>
          </div>
        </section>
      </div>
    </main>
  );
}
