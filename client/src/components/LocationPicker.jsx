import { useEffect, useRef, useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

import { useAuth } from "../provider/AuthProvider";
import { reverseGeocode, searchAddress } from "../API/geocoding";
import Map from "./Map";
import ValidationCaption from "./ValidationCaption";

const SEARCH_RESULT_ZOOM = 16;

const LocationPicker = ({ value, onChange, error, reportType }) => {
  const { setAlert } = useAuth();
  const mapRef = useRef();

  const [searchText, setSearchText] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!value) setSearchText("");
  }, [value]);

  const placePin = (latitude, longitude) => {
    onChange({ latitude, longitude });
    reverseGeocode(latitude, longitude)
      .then((address) => {
        onChange({ latitude, longitude, ...address });
        setSearchText(address.label ?? "");
      })
      .catch(() => {});
  };

  const handleSearch = () => {
    if (!searchText.trim()) return;

    setIsSearching(true);
    searchAddress(searchText.trim())
      .then((location) => {
        if (!location) {
          setAlert({ message: "Nincs találat erre a címre!", severity: "warning" });
          return;
        }
        onChange(location);
        setSearchText(location.label);
        mapRef.current.flyTo({ center: [location.longitude, location.latitude], zoom: SEARCH_RESULT_ZOOM });
      })
      .catch((e) => setAlert({ message: e.message || "Hiba a címkeresés során!", severity: "error" }))
      .finally(() => setIsSearching(false));
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "flex-start" } }}>
        <TextField
          fullWidth
          size="small"
          label="Cím keresése"
          placeholder="pl. Andrássy út 1, Budapest"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          helperText={value ? null : "Bökj a térképre, keress címre, vagy használd a saját helyzeted gombot!"}
        />
        <Button
          type="button"
          variant="outlined"
          onClick={handleSearch}
          disabled={isSearching}
          startIcon={<SearchIcon />}
          sx={{ flexShrink: 0 }}
        >
          Keresés
        </Button>
      </Stack>

      <Map
        ref={mapRef}
        pins={value ? [{ id: "selected", ...value, reportType }] : []}
        onMapClick={placePin}
        onPinDragEnd={placePin}
        onMyLocation={placePin}
        error={!!error}
      />

      {error && <ValidationCaption message={error} />}
    </Stack>
  );
};

export default LocationPicker;
