
import styled from "styled-components";
import { Container, Button } from "react-bootstrap";

export const TeamPage = styled(Container)`
  max-width: 1250px;
`;

export const TeamHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin: 25px 0;
  flex-wrap: wrap;
`;

export const TeamTitle = styled.h2`
  font-weight: 700;
  color: #198754;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
`;

export const TeamSubtitle = styled.p`
  color: #6c757d;
  margin-bottom: 0;
`;

export const TeamPageButton = styled(Button)`
  border-radius: 8px;
  font-weight: 600;
`;

export const TeamCard = styled.div`
  background: #fff;
  padding: 24px;
  border-radius: 14px;
  border: 1px solid #e8e8e8;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);

  @media (max-width: 576px) {
    padding: 16px;
  }
`;

export const TeamCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;

  h5 {
    font-weight: 700;
    color: #242424;
  }
`;

export const TeamFormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  .form-label {
    font-weight: 600;
    color: #444;
    margin-bottom: 6px;
  }

  .form-control,
  .form-select {
    min-height: 44px;
    border-radius: 8px;
  }

  button {
    min-height: 44px;
    border-radius: 8px;
    font-weight: 600;
  }
`;

export const TeamList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const TeamItem = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 17px;
  border: 1px solid #e9ecef;
  border-radius: 10px;
  transition: background 0.2s ease;

  &:hover {
    background: #f8faf9;
  }

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

export const TeamInfo = styled.div`
  min-width: 0;
  overflow-wrap: anywhere;

  h6 {
    font-size: 17px;
    font-weight: 700;
    color: #198754;
    margin-bottom: 9px;
  }

  p {
    font-size: 13px;
    color: #6c757d;
    margin-bottom: 4px;
  }
`;

export const TeamActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`;

export const TeamActionButton = styled(Button)`
  width: 38px;
  height: 38px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
`;

export const EmptyState = styled.div`
  padding: 35px 15px;
  text-align: center;
  color: #6c757d;
`;
