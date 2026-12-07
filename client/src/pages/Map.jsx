import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Box, Button, Chip, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CircleIcon from "@mui/icons-material/Circle";

import { endpoints, getData, searchPlace } from "../API/apiCalls";
import { useAuth } from "../provider/AuthProvider";
import { BUDAPEST_CENTER, REPORT_TYPE_COLORS, REPORT_TYPES } from "../constants/constants";
import dayjs from "../utils/dayjs";
import DogMap from "../components/Map/DogMap";
import MapTopBar from "../components/Map/MapTopBar";
import FilterPanel from "../components/Map/FilterPanel";

const initialFilters = {
  type: "",
  sizes: [],
  breedId: null,
  colors: [],
  sex: "",
  days: 30,
  radiusKm: 20,
  name: "",
  chipNumber: "",
};


const Map = () => {
  const { setAlert } = useAuth();

  const [dogs, setDogs] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedDog, setSelectedDog] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mapStyle, setMapStyle] = useState(localStorage.getItem("mancsradar_mapStyle") || "light");
  const [center, setCenter] = useState(BUDAPEST_CENTER);
  const mapRef = useRef(null);

  const radiusCenter = filters.radiusKm ? center : null;
  const activeCount = [filters.sizes.length, filters.breedId, filters.colors.length, filters.sex, filters.days, filters.radiusKm, filters.name, filters.chipNumber]
    .filter(Boolean).length;

  useEffect(() => {
    const query = {
      status: "Active",
      reportType: filters.type || undefined,
      breedId: filters.breedId || undefined,
    };

    if (radiusCenter) {
      query.latitude = radiusCenter.latitude;
      query.longitude = radiusCenter.longitude;
      query.radiusMeters = filters.radiusKm * 1000;
    }

    getData(endpoints.getDogs, query)
      .then((result) => setDogs(result.data))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));
  }, [filters.type, filters.breedId, filters.radiusKm, radiusCenter, setAlert]);

  const isShown = (dog) => {
    if (dog.latitude == null || dog.longitude == null) return false;
    if (filters.sizes.length > 0 && !filters.sizes.includes(dog.size)) return false;
    if (filters.colors.length > 0 && !filters.colors.some((color) => dog.color.includes(color))) return false;
    if (filters.sex && dog.sex !== filters.sex) return false;
    if (filters.days && dayjs(dog.lastSeenAt).isBefore(dayjs().startOf("day").subtract(Number(filters.days), "day")))
      return false;
    if (filters.name && !(dog.name || "").toLowerCase().includes(filters.name.toLowerCase())) return false;
    if (filters.chipNumber && !(dog.chipNumber || "").includes(filters.chipNumber)) return false;
    return true;
  };

  const shownDogs = dogs.filter(isShown);

  const handleFilterChange = (name, value) => setFilters({ ...filters, [name]: value });

  const handleClearFilters = () => setFilters({ ...initialFilters, type: filters.type });

  const handleSearch = (text) => {
    if (!text.trim()) return;

    searchPlace(text.trim())
      .then((place) => {
        if (!place) {
          setAlert({ message: "Nem található ilyen hely", severity: "warning" });
          return;
        }
        const [minLat, maxLat, minLon, maxLon] = place.boundingbox.map(Number);
        mapRef.current.fitBounds(
          [
            [minLon, minLat],
            [maxLon, maxLat],
          ],
          { padding: 40, maxZoom: 15, duration: 1500 }
        );
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));
  };

  const handleStyleClick = () => {
    const newStyle = mapStyle === "dark" ? "light" : "dark";
    setMapStyle(newStyle);
    localStorage.setItem("mancsradar_mapStyle", newStyle);
  };

  return (
    <Box
      className={mapStyle === "dark" ? "dark" : undefined}
      sx={{
        position: "relative",
        flexGrow: 1,
        minHeight: 0,
        overflow: "hidden",
        bgcolor: "background.default",
        color: "text.primary",
        "& .maplibregl-popup-content": { p: 0, background: "none", boxShadow: "none" },
        "& .maplibregl-popup-tip": { display: "none" },
      }}
    >
      <DogMap
        mapRef={mapRef}
        dogs={shownDogs}
        mapStyle={mapStyle}
        selectedDog={selectedDog}
        onDogClick={setSelectedDog}
        onMoveEnd={setCenter}
      />

      <MapTopBar
        filters={filters}
        onChange={handleFilterChange}
        onSearch={handleSearch}
        activeCount={activeCount}
        onFiltersClick={() => setFiltersOpen(!filtersOpen)}
        mapStyle={mapStyle}
        onStyleClick={handleStyleClick}
      />

      <FilterPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      <Stack direction="row" spacing={1} useFlexGap sx={{ position: "absolute", zIndex: 2, left: 12, bottom: 12, maxWidth: "calc(100% - 72px)", flexWrap: "wrap", alignItems: "center" }}>
        {Object.entries(REPORT_TYPES).map(([key, label]) => (
          <Chip
            key={key}
            size="small"
            icon={<CircleIcon />}
            label={label}
            sx={{ bgcolor: "background.paper", "& .MuiChip-icon": { color: `${REPORT_TYPE_COLORS[key]}.main` } }}
          />
        ))}
        <Chip size="small" label={`${shownDogs.length} találat`} sx={{ bgcolor: "background.paper" }} />
        <Button variant="contained" size="small" startIcon={<AddIcon />} component={Link} to="/report">
          Új bejelentés
        </Button>
      </Stack>
    </Box>
  );
};

export default Map;
