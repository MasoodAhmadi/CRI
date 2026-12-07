
import styled from "styled-components";

export const Page = styled.div`
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 30px 20px 60px;

    @media (max-width: 600px) {
        padding: 20px 14px 40px;
    }
`;

export const Hero = styled.section`
    background: linear-gradient(120deg, #245b35, #548f3f);
    color: white;
    padding: 48px 40px;
    border-radius: 18px;
    margin-bottom: 28px;

    @media (max-width: 600px) {
        padding: 32px 22px;
    }
`;

export const HeroLabel = styled.div`
    color: #bce3a7;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 2px;
    margin-bottom: 10px;
`;

export const HeroTitle = styled.h1`
    font-size: clamp(28px, 5vw, 42px);
    font-weight: 800;
    margin: 0 0 12px;
`;

export const HeroDescription = styled.p`
    max-width: 650px;
    margin: 0;
    line-height: 1.7;
    color: #edf5e9;
`;

export const Tabs = styled.div`
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    border-bottom: 1px solid #e5e9e5;
    margin-bottom: 28px;
`;

export const Tab = styled.button`
    border: 0;
    background: transparent;
    color: ${({ $active }) => ($active ? "#367a3f" : "#6b746c")};
    border-bottom: 3px solid
        ${({ $active }) => ($active ? "#548f3f" : "transparent")};
    padding: 13px 18px;
    font-weight: 700;
    cursor: pointer;
    margin-bottom: -1px;

    &:hover {
        color: #367a3f;
    }
`;

export const Section = styled.section`
    display: flex;
    flex-direction: column;
    gap: 20px;
`;

export const SectionTitle = styled.h2`
    font-size: 21px;
    font-weight: 800;
    color: #263c2b;
    margin: 12px 0 4px;
`;

export const TournamentCard = styled.article`
    background: #fff;
    border: 1px solid #e5ebe5;
    border-radius: 15px;
    padding: 24px;
    box-shadow: 0 5px 18px rgba(30, 65, 35, 0.05);

    summary {
        cursor: pointer;
        list-style: none;
    }

    summary::-webkit-details-marker {
        display: none;
    }

    details[open] summary {
        margin-bottom: 18px;
    }

    @media (max-width: 600px) {
        padding: 17px;
    }
`;

export const TournamentHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
`;

export const PlayerGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
    gap: 16px;
`;

export const PlayerCard = styled.article`
    border: 1px solid #e8eee8;
    border-radius: 13px;
    padding: 19px 14px;
    text-align: center;
    background: #fff;
`;

export const PlayerPhoto = styled.img`
    width: 82px;
    height: 82px;
    object-fit: cover;
    border-radius: 50%;
    background: #edf3eb;
    margin-bottom: 12px;
`;

export const PlayerName = styled.h3`
    color: #263c2b;
    font-size: 16px;
    font-weight: 800;
    margin: 0 0 7px;
`;

export const PlayerMeta = styled.p`
    color: #707a71;
    font-size: 13px;
    margin: 5px 0;
    line-height: 1.5;
`;

export const Status = styled.span`
    display: inline-block;
    margin-top: 9px;
    padding: 5px 11px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 800;

    background: ${({ status }) => {
        if (status === "Approved" || status === "registration-open") {
            return "#e5f4e7";
        }
        if (status === "Rejected" || status === "cancelled") {
            return "#fce9e9";
        }
        return "#fff3d8";
    }};

    color: ${({ status }) => {
        if (status === "Approved" || status === "registration-open") {
            return "#26733a";
        }
        if (status === "Rejected" || status === "cancelled") {
            return "#b43b3b";
        }
        return "#91620a";
    }};
`;

export const Count = styled.span`
    display: inline-block;
    color: #367a3f;
    font-size: 13px;
    font-weight: 800;
    margin-top: 15px;
`;

export const TeamList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
`;

export const TeamItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 15px;
    border: 1px solid #e8eee8;
    border-radius: 11px;

    strong {
        color: #263c2b;
    }
`;

export const EmptyState = styled.div`
    padding: 28px 20px;
    text-align: center;
    color: #737d74;
    background: #f7faf6;
    border: 1px dashed #dce7dc;
    border-radius: 12px;
`;

export const ErrorMessage = styled.div`
    color: #a52e2e;
    background: #fff0f0;
    border: 1px solid #f1cccc;
    border-radius: 10px;
    padding: 14px 16px;
`;
