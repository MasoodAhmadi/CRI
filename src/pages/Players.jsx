// import PlayerModal from "../components/playermodal";
import { useLocation } from "react-router-dom";
import PlayerCard from "../components/playercard";
import PaginationComponent from "../components/pagination";
import React, { useState, useEffect, useCallback } from "react";
import { SquadCount, PlayersGrid } from "../styles/players.style";
import { SquadContainer, SquadHeader } from "../styles/players.style";
const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "no backend service working!";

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
  const location = useLocation();

  const [cricketPlayers, setCricketPlayers] = useState([]);
  const [footballPlayers, setFootballPlayers] = useState([]);

  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const [loadingCricket, setLoadingCricket] = useState(true);
  const [loadingFootball, setLoadingFootball] = useState(true);

  const [cricketError, setCricketError] = useState("");
  const [footballError, setFootballError] = useState("");

  const [cricketCurrentPage, setCricketCurrentPage] = useState(1);
  const [footballCurrentPage, setFootballCurrentPage] = useState(1);

  const pageSize = 6;

  const fetchPlayersBySport = useCallback(async (sport, signal) => {
    const setLoading =
      sport === "Cricket" ? setLoadingCricket : setLoadingFootball;

    const setError = sport === "Cricket" ? setCricketError : setFootballError;

    const setPlayers =
      sport === "Cricket" ? setCricketPlayers : setFootballPlayers;

    try {
      setLoading(true);
      setError("");

      const result = await fetchWithRetry(
        `${API_BASE_URL}/api/players?sport=${sport}`,
        signal,
        3,
      );

      if (!result.success) {
        throw new Error(result.message || `Could not load ${sport} players.`);
      }

      if (!signal.aborted) {
        const approvedPlayers = (result.data || []).filter(
          (player) => player.status === "Approved",
        );

        setPlayers(approvedPlayers);
      }
    } catch (err) {
      if (err.name === "AbortError") return;

      console.error(`${sport} players fetch error:`, err);

      if (!signal.aborted) {
        setError(err.message || `Failed to fetch ${sport} players.`);
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const cricketController = new AbortController();
    const footballController = new AbortController();

    fetchPlayersBySport("Cricket", cricketController.signal);
    fetchPlayersBySport("Football", footballController.signal);

    return () => {
      cricketController.abort();
      footballController.abort();
    };
  }, [location.pathname, fetchPlayersBySport]);

  const cricketStartIndex = (cricketCurrentPage - 1) * pageSize;
  const paginatedCricketPlayers = cricketPlayers.slice(
    cricketStartIndex,
    cricketStartIndex + pageSize,
  );

  const footballStartIndex = (footballCurrentPage - 1) * pageSize;
  const paginatedFootballPlayers = footballPlayers.slice(
    footballStartIndex,
    footballStartIndex + pageSize,
  );

  useEffect(() => {
    setCricketCurrentPage(1);
  }, [cricketPlayers.length]);

  useEffect(() => {
    setFootballCurrentPage(1);
  }, [footballPlayers.length]);

  return (
    <>
      {/* CRICKET SQUAD */}
      <SquadContainer>
        <SquadHeader>
          <div>
            <h1>Our Cricket Squad</h1>
            <p>Meet the players representing our cricket team.</p>
          </div>

          <SquadCount>{cricketPlayers.length} Players</SquadCount>
        </SquadHeader>

        {loadingCricket ? (
          <p>Loading cricket players...</p>
        ) : cricketError ? (
          <p>{cricketError}</p>
        ) : cricketPlayers.length === 0 ? (
          <p>No approved cricket players found.</p>
        ) : (
          <PlayersGrid>
            {paginatedCricketPlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onClick={() => setSelectedPlayer(player)}
              />
            ))}
          </PlayersGrid>
        )}
        <div className="mt-4">
          <PaginationComponent
            itemsCount={cricketPlayers.length}
            pageSize={pageSize}
            currentPage={cricketCurrentPage}
            onPageChange={(page) => setCricketCurrentPage(page)}
          />
        </div>
      </SquadContainer>

      <hr className="my-5" />

      {/* FOOTBALL SQUAD */}
      <SquadContainer>
        <SquadHeader>
          <div>
            <h1>Our Football Squad</h1>
            <p>Meet the players representing our football team.</p>
          </div>

          <SquadCount>{footballPlayers.length} Players</SquadCount>
        </SquadHeader>

        {loadingFootball ? (
          <p>Loading football players...</p>
        ) : footballError ? (
          <p>{footballError}</p>
        ) : footballPlayers.length === 0 ? (
          <p>No approved football players found.</p>
        ) : (
          <PlayersGrid>
            {paginatedFootballPlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                onClick={() => setSelectedPlayer(player)}
              />
            ))}
          </PlayersGrid>
        )}
        <div className="mt-4">
          <PaginationComponent
            itemsCount={footballPlayers.length}
            pageSize={pageSize}
            currentPage={footballCurrentPage}
            onPageChange={(page) => setFootballCurrentPage(page)}
          />
        </div>
      </SquadContainer>

      {/* SHARED PLAYER MODAL */}
      {/* <PlayerModal
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      /> */}
    </>
  );
};

export default PlayersPage;
