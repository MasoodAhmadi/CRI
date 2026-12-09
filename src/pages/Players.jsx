import PlayerCard from "../components/playercard";
import React, { useState, useEffect, useCallback } from "react";
import PlayerModal from "../components/playermodal";
import { SquadCount, PlayersGrid } from "../styles/players.style";
import { SquadContainer, SquadHeader } from "../styles/players.style";
import { useLocation } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_BACKEND_URL_3 ||
  import.meta.env.VITE_BACKEND_URL_2 ||
  "no backend service working!";

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const timer = setTimeout(resolve, ms);

    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

const fetchWithRetry = async (url, signal, attempts = 3) => {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const controller = new AbortController();
    let timedOut = false;

    const abortRequest = () => controller.abort();

    signal?.addEventListener("abort", abortRequest, { once: true });

    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      if (!API_BASE_URL) {
        throw new Error("Backend URL is not configured.");
      }

      const response = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error = new Error(
          data.message ||
            data.error ||
            `Players API failed: ${response.status}`,
        );

        if (response.status < 500 && response.status !== 429) {
          error.noRetry = true;
        }

        throw error;
      }

      return data;
    } catch (error) {
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      lastError = timedOut ? new Error("Players request timed out.") : error;

      if (
        error.noRetry ||
        error.message === "Backend URL is not configured." ||
        attempt === attempts
      ) {
        throw lastError;
      }

      console.warn(
        `Players request failed. Retry ${attempt}/${attempts}:`,
        lastError.message,
      );
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", abortRequest);
    }

    await sleep(attempt * 1500, signal);
  }

  throw lastError || new Error("Unable to load players.");
};

const PlayersPage = () => {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const location = useLocation();

  const fetchPlayers = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchWithRetry(
        `${API_BASE_URL}/api/players`,
        signal,
        3,
      );

      if (!result.success) {
        throw new Error(result.message || "Could not load players.");
      }

      if (!signal.aborted) {
        const approvedPlayers = (result.data || []).filter(
          (player) => player.status === "Approved",
        );

        setPlayers(approvedPlayers);
        setError("");
      }
    } catch (err) {
      if (err.name === "AbortError") return;

      console.error("Player fetch error:", err);

      if (!signal.aborted) {
        setError(err.message || "Failed to fetch players.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchPlayers(controller.signal);

    return () => controller.abort();
  }, [location.pathname, fetchPlayers]);

  return (
    <>
      <SquadContainer>
        <SquadHeader>
          <div>
            <h1>Our Cricket Squad</h1>
            <p>Meet the players representing our team.</p>
          </div>

          <SquadCount>{players.length} Players</SquadCount>
        </SquadHeader>

        {loading ? (
          <p>Loading players...</p>
        ) : error ? (
          <p>{error}</p>
        ) : players.length === 0 ? (
          <p>No approved players found.</p>
        ) : (
          <PlayersGrid>
            {players.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onClick={() => setSelectedPlayer(player)}
              />
            ))}
          </PlayersGrid>
        )}

        <PlayerModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
        />
      </SquadContainer>
      <hr className="my-5" />
      <SquadContainer>
        <SquadHeader>
          <div>
            <h1>Our Football Squad</h1>
            <p>Meet the players representing our team.</p>
          </div>

          <SquadCount>{players.length} Players</SquadCount>
        </SquadHeader>

        {loading ? (
          <p>Loading players...</p>
        ) : error ? (
          <p>{error}</p>
        ) : players.length === 0 ? (
          <p>No approved players found.</p>
        ) : (
          <PlayersGrid>
            {players.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onClick={() => setSelectedPlayer(player)}
              />
            ))}
          </PlayersGrid>
        )}

        <PlayerModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
        />
      </SquadContainer>
    </>
  );
};

export default PlayersPage;
