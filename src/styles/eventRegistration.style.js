
import styled from "styled-components";

export const Page = styled.main`
  min-height: 100vh;
  padding: 60px 20px;
  background: #f7f8fa;

  @media (max-width: 600px) {
    padding: 32px 14px;
  }
`;

export const Container = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
`;

export const Header = styled.header`
  text-align: center;
  margin-bottom: 32px;
`;

export const Eyebrow = styled.span`
  display: inline-block;
  color: #d49b24;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-bottom: 10px;
`;

export const Title = styled.h1`
  margin: 0;
  color: #17251e;
  font-size: clamp(30px, 5vw, 42px);
  font-weight: 800;
`;

export const Description = styled.p`
  max-width: 540px;
  margin: 12px auto 0;
  color: #68736c;
  font-size: 15px;
  line-height: 1.7;
`;

export const EventInfo = styled.section`
  padding: 26px;
  margin-bottom: 24px;
  background: #173c2b;
  color: white;
  border-radius: 14px;

  h2 {
    margin: 4px 0 8px;
    font-size: 23px;
  }

  p {
    margin: 0;
    color: #d5e0d9;
    font-size: 14px;
    line-height: 1.6;
  }

  ${Eyebrow} {
    color: #edbd52;
  }

  @media (max-width: 600px) {
    padding: 20px;
  }
`;

export const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;

  span {
    color: #b8c9bf;
    font-size: 12px;
  }

  strong {
    color: white;
    font-size: 14px;
    overflow-wrap: anywhere;
  }
`;

export const FormCard = styled.section`
  padding: 32px;
  background: white;
  border: 1px solid #e8ece9;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(20, 40, 28, 0.04);

  @media (max-width: 600px) {
    padding: 22px 17px;
  }
`;

export const FormTitle = styled.h2`
  margin: 0;
  color: #17251e;
  font-size: 23px;
`;

export const FormDescription = styled.p`
  margin: 8px 0 26px;
  color: #758078;
  font-size: 14px;
  line-height: 1.6;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 22px;

  small {
    color: #858e88;
    font-size: 12px;
    text-align: center;
  }
`;

export const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

export const Label = styled.label`
  color: #29372f;
  font-size: 13px;
  font-weight: 700;
`;

const controlStyles = `
  width: 100%;
  min-width: 0;
  height: 48px;
  padding: 0 13px;
  color: #26352c;
  background: #fff;
  border: 1px solid #dfe5e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;

  &::placeholder {
    color: #a0aaa3;
  }

  &:focus {
    border-color: #276344;
    box-shadow: 0 0 0 3px rgba(39, 99, 68, 0.1);
  }

  &:disabled {
    background: #f3f5f3;
    cursor: not-allowed;
  }
`;

export const Input = styled.input`
  ${controlStyles}
`;

export const Select = styled.select`
  ${controlStyles}
  cursor: pointer;
`;

export const SubmitButton = styled.button`
  width: 100%;
  min-height: 50px;
  padding: 13px 20px;
  color: white;
  background: #1d5939;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    background: #16472d;
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const Message = styled.div`
  padding: 13px 15px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.5;

  ${({ type }) =>
        type === "success"
            ? `
        color: #17613a;
        background: #eaf6ee;
        border: 1px solid #cce8d4;
      `
            : `
        color: #a32d2d;
        background: #fff0f0;
        border: 1px solid #f3d0d0;
      `}
`;

export const ClosedMessage = styled.div`
  padding: 18px;
  color: #805d17;
  background: #fff8e7;
  border: 1px solid #f0dfb6;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
`;

export const Loading = styled.div`
  padding: 100px 20px;
  color: #526158;
  text-align: center;
  font-size: 15px;
`;

export const BackLink = styled.a`
  display: inline-block;
  margin-top: 20px;
  color: #1d5939;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;
