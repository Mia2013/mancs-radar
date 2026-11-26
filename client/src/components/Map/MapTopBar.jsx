import { useState } from "react";
import { Badge, Button, Chip, IconButton, InputBase, Paper, Stack, Tooltip } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import CheckIcon from "@mui/icons-material/Check";
import SearchIcon from "@mui/icons-material/Search";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";

import { REPORT_TYPE_COLORS, REPORT_TYPES } from "../../constants/constants";

const MapTopBar = ({ filters, onChange, onSearch, activeCount, onFiltersClick, mapStyle, onStyleClick }) => {
  const [searchText, setSearchText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchText);
  };

  return (
    <Paper
      elevation={6}
      sx={{
        position: "absolute",
        zIndex: 2,
        top: 12,
        left: 12,
        right: 12,
        mx: "auto",
        maxWidth: 960,
        borderRadius: { xs: 4, md: 999 },
        px: 1.5,
        py: 1,
      }}
    >
      <Stack direction="row" useFlexGap spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
        <Badge badgeContent={activeCount} color="secondary">
          <Button variant="contained" startIcon={<TuneIcon />} onClick={onFiltersClick}>
            Szűrők
          </Button>
        </Badge>

        <Stack
          component="form"
          direction="row"
          onSubmit={handleSubmit}
          sx={{ alignItems: "center", flex: "1 1 160px", pl: 1 }}
        >
          <InputBase
            fullWidth
            placeholder="Kerület, város, cím…"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Tooltip title="Keresés">
            <IconButton type="submit" aria-label="Keresés">
              <SearchIcon />
            </IconButton>
          </Tooltip>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Chip
            label={REPORT_TYPES.Lost}
            icon={filters.type === "Lost" ? <CheckIcon /> : undefined}
            color={ REPORT_TYPE_COLORS.Lost }
            variant={filters.type === "Lost" ? "filled" : "outlined"}
            sx={{fontWeight: "bolder"}}
            onClick={() => onChange("type", filters.type === "Lost" ? "" : "Lost")}
        
          />
          <Chip
            label={REPORT_TYPES.Found}
            icon={filters.type === "Found" ? <CheckIcon /> : undefined}
            color={ REPORT_TYPE_COLORS.Found}
            variant={filters.type === "Found" ? "filled" : "outlined"}
            onClick={() => onChange("type", filters.type === "Found" ? "" : "Found")}
                        sx={{fontWeight: "bolder"}}

          />
          <Tooltip title={mapStyle === "dark" ? "Világos térkép" : "Sötét térkép"}>
            <IconButton onClick={onStyleClick}>
              {mapStyle === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default MapTopBar;
