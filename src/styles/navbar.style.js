import styled from "styled-components";
import { hoverGlow } from "./mixins";
import { Nav, NavDropdown, Navbar } from "react-bootstrap";

export const StyledNavDropdown = styled(NavDropdown)`
  .dropdown-toggle {
    color: #fff !important;
    background: transparent !important;
    border: 1px solid #fff !important;
    border-radius: 4px !important;
    padding: 8px 10px !important;
    font-weight: 600;
    font-size: 14px;
    text-decoration: none;
    transition: all 0.2s ease;
  }

  .dropdown-toggle:hover,
  .dropdown-toggle:focus,
  &.show .dropdown-toggle {
    color: #fff !important;
    background:linear-gradient(120deg, #075b35, #198754) !important;
    border-color: #fff !important;
  }

  .dropdown-menu {
    background: linear-gradient(120deg, #075b35, #198754);
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 6px;
    padding: 6px;
    min-width: 180px;
    margin-top: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
  }

  .dropdown-item {
    color: #fff !important;
    font-size: 14px;
    font-weight: 600;
    padding: 9px 12px;
    border-radius: 4px;
    transition: background 0.2s ease;
  }

  .dropdown-item:hover,
  .dropdown-item:focus,
  .dropdown-item.active {
    color: #fff !important;
    background: rgba(255, 255, 255, 0.18) !important;
  }

  .dropdown-divider {
    border-top-color: rgba(255, 255, 255, 0.35);
    margin: 5px 0;
  }
`;

export const MainNavbar = styled(Navbar)`
  background-color: ${({ theme }) => theme.colors.primary};
`;

export const NavLinks = styled(Nav)`
  display: flex;
  gap: 1.5rem;
  align-items: center;
  width: 100%;

  @media (max-width: 550px) {
    gap: 1rem;
    padding-top: 1rem;
  }
`;


export const NavLink = styled(Nav.Link)`
  color: ${({ theme }) => theme.colors.light} !important;
  font-size: 1rem;
  font-weight: ${({ theme }) => theme.typography.weightMedium};

  /* button-like appearance */
  padding: 0.5rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.light};
  border-radius: ${({ theme }) => theme.radius.sm};
  text-align: center;
  transition: background 0.2s, color 0.2s;

  &:hover, &:focus {
    background: ${({ theme }) => theme.colors.light};
    color: ${({ theme }) => theme.colors.primary} !important;
  }

  ${hoverGlow("#FFCC00")};
`;

export const NavRight = styled(Nav)`
  margin-left: auto; 
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 550px) {
    padding-top: 1rem;
  }
`;


const AuthButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.light};
  font-size: 1rem;
  padding: 0.5rem 1rem;
  border-radius: ${({ theme }) => theme.radius.md};
  ${hoverGlow("#FFCC00")};
`;

export const LoginButton = AuthButton;
export const LogoutButton = AuthButton;

