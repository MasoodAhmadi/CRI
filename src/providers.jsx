import { ThemeProvider } from "styled-components";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { theme } from "./styles/theme";
import GlobalStyles from "./styles/globalStyle";

export default function Providers({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      {children}
      <ToastContainer
        position="bottom-left"
        autoClose={3000}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        theme="colored"
        style={{ zIndex: 20000 }}
      />
    </ThemeProvider>
  );
}
