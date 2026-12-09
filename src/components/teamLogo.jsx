import react, { useState } from "react";
import TeamLogos from "../utils/TeamLogos";

export default function TeamLogo({ teamName }) {
  const [imageError, setImageError] = useState(false);

  const logo = TeamLogos[teamName];

  if (!logo || imageError) {
    return (
      <div
        style={{
          width: "50px",
          height: "35px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "22px",
        }}
        title={`${teamName} logo unavailable`}
      >
        🏏
      </div>
    );
  }

  return (
    <img
      src={logo}
      alt={`${teamName} logo`}
      onError={() => setImageError(true)}
      style={{
        width: "50px",
        height: "35px",
        objectFit: "contain",
        borderRadius: "6px",
      }}
    />
  );
}
