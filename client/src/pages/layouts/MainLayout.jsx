import { Outlet } from "react-router";
import { Box } from "@mui/material";
import Navigation from "../../components/Nav";
import Footer from "../../components/Footer";

const MainLayout = () => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navigation />
      <Box
        component="main"
        sx={{ flexGrow: 1, minHeight: 0, display: "flex", flexDirection: "column" }}
      >
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};

export default MainLayout;
