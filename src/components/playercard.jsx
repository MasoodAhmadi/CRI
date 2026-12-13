import React from "react";
import { createAvatar } from "@dicebear/core";
import * as Avatar from "@radix-ui/react-avatar";
import { adventurerNeutral } from "@dicebear/collection";
import { PlayerCardWrapper, PlayerImage } from "../styles/players.style";
import { JerseyNumber, PlayerInfo, PlayerRole } from "../styles/players.style";

const PlayerCard = ({ player, onClick }) => {
  const generatedAvatar = createAvatar(adventurerNeutral, {
    seed: String(player._id || player.name || "player"),
    size: 160,
    radius: 50,
    backgroundColor: ["eaf2ff", "e0f2fe", "dcfce7", "fef3c7"],
    gender: ["male"],
  }).toDataUri();

  return (
    <PlayerCardWrapper onClick={onClick}>
      <PlayerImage>
        <Avatar.Root className="player-avatar">
          <Avatar.Image
            src={player.photo || undefined}
            alt={player.name}
            className="player-avatar-image"
          />

          <Avatar.Fallback className="player-avatar-fallback" delayMs={0}>
            <img src={generatedAvatar} alt={`${player.name} avatar`} />
          </Avatar.Fallback>
        </Avatar.Root>

        <JerseyNumber>#{player.jerseyNumber}</JerseyNumber>
      </PlayerImage>

      <PlayerInfo>
        <h3>{player.name}</h3>
        <p>📍 {player.city}</p>
        <PlayerRole>{player.role}</PlayerRole>
      </PlayerInfo>
    </PlayerCardWrapper>
  );
};

export default PlayerCard;
