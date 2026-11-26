import { useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Slider,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";

import { endpoints, getData } from "../../API/apiCalls";
import { useAuth } from "../../provider/AuthProvider";
import { DOG_COLORS, DOG_SEXES, DOG_SIZES, REPORT_TYPE_COLORS, REPORT_TYPES } from "../../constants/constants";

const FilterSection = ({ title, children }) => (
  <Stack spacing={1}>
    <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1.5 }}>
      {title}
    </Typography>
    <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
      {children}
    </Stack>
  </Stack>
);

const FilterPanel = ({ open, onClose, filters, onChange, onClear }) => {
  const { setAlert } = useAuth();
  const [breeds, setBreeds] = useState([]);

  useEffect(() => {
    getData(endpoints.getBreeds)
      .then(setBreeds)
      .catch((error) => setAlert({ message: error.message, severity: "error" }));
  }, [setAlert]);

  const handleTypeClick = (type) => onChange("type", filters.type === type ? "" : type);

  const handleSizeClick = (size) => {
    const sizes = filters.sizes.includes(size)
      ? filters.sizes.filter((item) => item !== size)
      : [...filters.sizes, size];
    onChange("sizes", sizes);
  };

  const handleColorClick = (color) => {
    const colors = filters.colors.includes(color)
      ? filters.colors.filter((item) => item !== color)
      : [...filters.colors, color];
    onChange("colors", colors);
  };

  const handleSexClick = (sex) => onChange("sex", filters.sex === sex ? "" : sex);

  if (!open) return null;

  return (
    <Paper
      elevation={8}
      sx={{
        position: "absolute",
        zIndex: 3,
        top: { xs: 0, md: 88 },
        bottom: { xs: 0, md: "auto" },
        left: { xs: 0, md: 16 },
        width: { xs: "100%", md: 320 },
        maxHeight: { md: "calc(100% - 152px)" },
         overflowY: "auto",
      }}
    >
      <Stack spacing={2.5} sx={{ p: 2.5 }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h5" component="h2">
            Szűrők
          </Typography>
          <IconButton onClick={onClose} aria-label="Szűrők bezárása">
            <CloseIcon />
          </IconButton>
        </Stack>

        <FilterSection title="Típus">
          <Chip
            label={REPORT_TYPES.Lost}
            icon={filters.type === "Lost" ? <CheckIcon /> : undefined}
            color={filters.type === "Lost" ? REPORT_TYPE_COLORS.Lost : "default"}
            variant={filters.type === "Lost" ? "filled" : "outlined"}
            onClick={() => handleTypeClick("Lost")}
          />
          <Chip
            label={REPORT_TYPES.Found}
            icon={filters.type === "Found" ? <CheckIcon /> : undefined}
            color={filters.type === "Found" ? REPORT_TYPE_COLORS.Found : "default"}
            variant={filters.type === "Found" ? "filled" : "outlined"}
            onClick={() => handleTypeClick("Found")}
          />
        </FilterSection>

        <FilterSection title="Méret">
          <Chip
            label={DOG_SIZES.Small}
            icon={filters.sizes.includes("Small") ? <CheckIcon /> : undefined}
            color={filters.sizes.includes("Small") ? "primary" : "default"}
            variant={filters.sizes.includes("Small") ? "filled" : "outlined"}
            onClick={() => handleSizeClick("Small")}
          />
          <Chip
            label={DOG_SIZES.Medium}
            icon={filters.sizes.includes("Medium") ? <CheckIcon /> : undefined}
            color={filters.sizes.includes("Medium") ? "primary" : "default"}
            variant={filters.sizes.includes("Medium") ? "filled" : "outlined"}
            onClick={() => handleSizeClick("Medium")}
          />
          <Chip
            label={DOG_SIZES.Large}
            icon={filters.sizes.includes("Large") ? <CheckIcon /> : undefined}
            color={filters.sizes.includes("Large") ? "primary" : "default"}
            variant={filters.sizes.includes("Large") ? "filled" : "outlined"}
            onClick={() => handleSizeClick("Large")}
          />
        </FilterSection>

        <FilterSection title="Fajta">
          <Autocomplete
            fullWidth
            size="small"
            options={breeds}
            getOptionLabel={(breed) => breed.name}
            value={breeds.find((breed) => breed.id === filters.breedId) || null}
            onChange={(e, breed) => onChange("breedId", breed ? breed.id : null)}
            renderInput={(params) => <TextField {...params} placeholder="Bármilyen fajta" />}
          />
        </FilterSection>

        <FilterSection title="Szín">
          {Object.entries(DOG_COLORS).map(([key, { label, color }]) => (
            <Tooltip key={key} title={label}>
              <Box
                component="button"
                type="button"
                aria-label={label}
                onClick={() => handleColorClick(key)}
                sx={{
                  width: 30,
                  height: 30,
                  p: 0,
                  borderRadius: "50%",
                  background: color,
                  cursor: "pointer",
                  border: 1,
                  borderColor: "divider",
                  outline: filters.colors.includes(key) ? 3 : 0,
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                }}
              />
            </Tooltip>
          ))}
        </FilterSection>

        <FilterSection title="Nem">
          <Chip
            label={DOG_SEXES.Male}
            icon={filters.sex === "Male" && <CheckIcon /> }
            color={filters.sex === "Male" ? "primary" : "default"}
            variant={filters.sex === "Male" ? "filled" : "outlined"}
            onClick={() => handleSexClick("Male")}
          />
          <Chip
            label={DOG_SEXES.Female}
            icon={filters.sex === "Female"  &&  <CheckIcon /> }
            color={filters.sex === "Female" ? "primary" : "default"}
            variant={filters.sex === "Female" ? "filled" : "outlined"}
            onClick={() => handleSexClick("Female")}
          />
          <Chip
            label={DOG_SEXES.Unknown}
            icon={filters.sex === "Unknown"  &&  <CheckIcon /> }
            color={filters.sex === "Unknown" ? "primary" : "default"}
            variant={filters.sex === "Unknown" ? "filled" : "outlined"}
            onClick={() => handleSexClick("Unknown")}
          />
 
        </FilterSection>

        <FilterSection title="Mikor látták utoljára">
          <Chip
            label="Bármikor"
            icon={filters.days === "" ? <CheckIcon /> : undefined}
            color={filters.days === "" ? "primary" : "default"}
            variant={filters.days === "" ? "filled" : "outlined"}
            onClick={() => onChange("days", "")}
          />
          <Chip
            label="Ma"
            icon={filters.days === 0 ? <CheckIcon /> : undefined}
            color={filters.days === 0 ? "primary" : "default"}
            variant={filters.days === 0 ? "filled" : "outlined"}
            onClick={() => onChange("days", 0)}
          />
          <Chip
            label="3 nap"
            icon={filters.days === 3 ? <CheckIcon /> : undefined}
            color={filters.days === 3 ? "primary" : "default"}
            variant={filters.days === 3 ? "filled" : "outlined"}
            onClick={() => onChange("days", 3)}
          />
          <Chip
            label="7 nap"
            icon={filters.days === 7  ? <CheckIcon /> : undefined}
            color={filters.days === 7  ? "primary" : "default"}
            variant={filters.days === 7  ? "filled" : "outlined"}
            onClick={() => onChange("days", 7 )}
          />
          <Chip
            label="30 nap"
            icon={filters.days === 30 ? <CheckIcon /> : undefined}
            color={filters.days === 30 ? "primary" : "default"}
            variant={filters.days === 30 ? "filled" : "outlined"}
            onClick={() => onChange("days", 30)}
          />
          <Chip
            label="60 nap"
            icon={filters.days === 60 ? <CheckIcon /> : undefined}
            color={filters.days === 60 ? "primary" : "default"}
            variant={filters.days === 60 ? "filled" : "outlined"}
            onClick={() => onChange("days", 60)}
          />
          <Chip
            label="1 éve"
            icon={filters.days === 365 ? <CheckIcon /> : undefined}
            color={filters.days === 365 ? "primary" : "default"}
            variant={filters.days === 365 ? "filled" : "outlined"}
            onClick={() => onChange("days", 365)}
          />
        </FilterSection>

        <FilterSection title={`Távolság a térkép közepétől: ${filters.radiusKm ? `${filters.radiusKm} km` : "bármennyi"}`}>
          <Box sx={{ px: 1, width: "100%" }}>
            <Slider
              key={filters.radiusKm}
              defaultValue={filters.radiusKm}
              min={1}
              max={300}
              valueLabelDisplay="auto"
              onChangeCommitted={(e, value) => onChange("radiusKm", value)}
             />
          </Box>
        </FilterSection>

        <FilterSection title="Név">
          <TextField
            key={filters.name}
            defaultValue={filters.name}
            fullWidth
            size="small"
            placeholder="Kutya neve"
            onBlur={(e) => onChange("name", e.target.value.trim())}
            onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
          />
        </FilterSection>

        <FilterSection title="Chipszám">
          <TextField
            key={filters.chipNumber}
            defaultValue={filters.chipNumber}
            fullWidth
            size="small"
            placeholder="15 számjegy"
            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 15 } }}
            onInput={(e) => (e.target.value = e.target.value.replace(/\D/g, ""))}
            onBlur={(e) => onChange("chipNumber", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
          />
        </FilterSection>

        <Button variant="outlined" color="inherit" onClick={onClear}>
          Szűrők törlése
        </Button>
      </Stack>
    </Paper>
  );
};

export default FilterPanel;
