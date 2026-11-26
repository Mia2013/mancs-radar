import { Outlet } from "react-router";
import { Box } from "@mui/material";
import Navigation from "../../components/Nav";

const MapLayout = () => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100dvh", overflow: "hidden" }}>
      <Navigation />
      <Box
        component="main"
        sx={{ flexGrow: 1, minHeight: 0, display: "flex", flexDirection: "column" }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default MapLayout;
