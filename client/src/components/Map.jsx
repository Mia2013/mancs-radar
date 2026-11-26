import L from "leaflet";
import {
  AttributionControl,
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Box, IconButton, Tooltip } from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";

import { useAuth } from "../provider/AuthProvider";
import { GEOLOCATION_ERROR_MESSAGES, PIN_IMAGES } from "../constants/constants";

const TILE_URL = `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${import.meta.env.VITE_CARTO_API_KEY}`;
const TILE_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>';
const BUDAPEST_CENTER = [47.4979, 19.0402];
const START_ZOOM = 11;
const PIN_ZOOM = 16;
const MAX_TILE_ZOOM = 18;
const MAX_MAP_ZOOM = 19;
const MY_LOCATION_BUTTON_BOTTOM = 84;

const PIN_SIZE = [36, 48];
const PIN_TIP = [18, 46];

const PIN_ICONS = {
  Lost: L.icon({ iconUrl: PIN_IMAGES.Lost, iconSize: PIN_SIZE, iconAnchor: PIN_TIP }),
  Found: L.icon({ iconUrl: PIN_IMAGES.Found, iconSize: PIN_SIZE, iconAnchor: PIN_TIP }),
};

const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => onMapClick?.(e.latlng.lat, e.latlng.lng),
  });
  return null;
};

const Map = ({ ref, pins = [], onMapClick, onPinDragEnd, onMyLocation, height = 320, error = false }) => {
  const { setAlert } = useAuth();

  const handleMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        ref?.current?.flyTo([latitude, longitude], PIN_ZOOM);
        onMyLocation?.(latitude, longitude);
      },
      (geolocationError) =>
        setAlert({ message: GEOLOCATION_ERROR_MESSAGES(geolocationError), severity: "warning" }),
      { enableHighAccuracy: true }
    );
  };

  const handlePinDragEnd = (e) => {
    const { lat: latitude, lng: longitude } = e.target.getLatLng();
    onPinDragEnd(latitude, longitude);
  };

  return (
    <Box
      sx={{
        position: "relative",
        isolation: "isolate",
        height,
        borderRadius: 1,
        overflow: "hidden",
        border: 1,
        borderColor: error ? "error.main" : "divider",
      }}
    >
      <MapContainer
        ref={ref}
        center={BUDAPEST_CENTER}
        zoom={START_ZOOM}
        maxZoom={MAX_MAP_ZOOM}
        zoomControl={false}
        attributionControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          url={TILE_URL}
          attribution={TILE_ATTRIBUTION}
          maxNativeZoom={MAX_TILE_ZOOM}
          maxZoom={MAX_MAP_ZOOM}
        />
        <ZoomControl position="bottomright" zoomInTitle="Nagyítás" zoomOutTitle="Kicsinyítés" />
        <AttributionControl position="bottomleft" prefix={false} />
        <MapClickHandler onMapClick={onMapClick} />
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.latitude, pin.longitude]}
            icon={PIN_ICONS[pin.reportType] ?? PIN_ICONS.Found}
            draggable={!!onPinDragEnd}
            eventHandlers={onPinDragEnd ? { dragend: handlePinDragEnd } : {}}
          />
        ))}
      </MapContainer>

      <Tooltip title="Saját helyzetem" placement="left">
        <IconButton
          aria-label="Saját helyzetem"
          onClick={handleMyLocation}
          sx={{
            position: "absolute",
            right: 10,
            bottom: MY_LOCATION_BUTTON_BOTTOM,
            zIndex: 1000,
            bgcolor: "background.paper",
            boxShadow: 2,
            "&:hover": { bgcolor: "grey.100" },
          }}
        >
          <MyLocationIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default Map;
