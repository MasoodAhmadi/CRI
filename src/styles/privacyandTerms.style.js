import styled from "styled-components";
import { Container } from "react-bootstrap";

export const ConductContainer = styled(Container)`
  padding: 10px 0;

  .nav-tabs {
    border-bottom: 2px solid #e5e9e5;
    gap: 8px;
    flex-wrap: nowrap;
  }

  .nav-tabs .nav-link {
    color: #505a50;
    font-weight: 700;
    border: 1px solid #e1e7e1;
    border-radius: 10px 10px 0 0;
    background: #f3f6f3;
    padding: 12px 18px;
    transition: all 0.2s ease;
  }

  .nav-tabs .nav-link:hover {
    color: #198754;
    background: #e8f4ec;
    border-color: #b7d9c2;
  }

  .nav-tabs .nav-link.active {
    color: #fff !important;
    background: #198754 !important;
    border-color: #198754 !important;
  }

  .accept-terms-btn {
    background-color: #198754;
    border-color: #198754;
    color: #fff;
    font-weight: 700;
  }

  .accept-terms-btn:hover:not(:disabled) {
    background-color: #146c43;
    border-color: #146c43;
  }

  @media (max-width: 576px) {
    .nav-tabs {
      gap: 4px;
    }

    .nav-tabs .nav-link {
      padding: 10px 8px;
      font-size: 13px;
    }
  }
`;

export const ConductModalTitle = styled.span`
  font-weight: 800;
  color: #202820;
  letter-spacing: -0.5px;
`;

export const ConductContent = styled.div`
  padding: 20px 8px 8px;
  color: #303830;
  line-height: 1.7;
  text-align: ${({ $rtl }) => ($rtl ? "right" : "left")};
  direction: ${({ $rtl }) => ($rtl ? "rtl" : "ltr")};

  @media (max-width: 576px) {
    padding: 15px 2px;
    font-size: 14px;
  }
`;

export const ConductIntro = styled.div`
  background: #f0f7f2;
  border-left: 4px solid #198754;
  border-radius: 8px;
  padding: 16px 18px;
  margin-bottom: 20px;

  h4 {
    font-weight: 800;
    margin-bottom: 8px;
    color: #176b3e;
  }

  p {
    margin-bottom: 0;
  }

  ${ConductContent}:has(&) {
    direction: ltr;
  }

  @media (max-width: 576px) {
    padding: 13px;
  }
`;

export const ConductRuleList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    position: relative;
    padding: 13px 15px 13px 42px;
    margin-bottom: 10px;
    background: #fff;
    border: 1px solid #e7ece7;
    border-radius: 9px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.035);
  }

  li::before {
    content: "";
    position: absolute;
    left: 17px;
    top: 21px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #198754;
  }

  strong {
    color: #176b3e;
  }

  @media (max-width: 576px) {
    li {
      padding: 12px 12px 12px 34px;
    }

    li::before {
      left: 13px;
    }
  }

  [dir="rtl"] & {
    li {
      padding: 13px 42px 13px 15px;
    }

    li::before {
      left: auto;
      right: 17px;
    }

    @media (max-width: 576px) {
      li {
        padding: 12px 34px 12px 12px;
      }

      li::before {
        right: 13px;
      }
    }
  }
`;

export const TermsCheckboxWrapper = styled.div`
  background: #f5f8f5;
  border: 1px solid #e1e9e1;
  border-radius: 10px;
  padding: 15px;
  margin: 15px;

  .form-check-label {
    font-weight: 600;
    line-height: 1.5;
  }
`;