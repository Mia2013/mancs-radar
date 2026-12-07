import "../utils/maplibre";
import MapGL, { GeolocateControl, Marker, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { Box } from "@mui/material";

import { useAuth } from "../provider/AuthProvider";
import { BUDAPEST_CENTER, PIN_IMAGES } from "../constants/constants";

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const START_ZOOM = 11;

const Map = ({ ref, pins = [], onMapClick, onPinDragEnd, onMyLocation, height = 320, error = false }) => {
  const { setAlert } = useAuth();

  return (
    <Box
      sx={{
        height,
        borderRadius: 1,
        overflow: "hidden",
        border: 1,
        borderColor: error ? "error.main" : "divider",
      }}
    >
      <MapGL
        ref={ref}
        initialViewState={{ ...BUDAPEST_CENTER, zoom: START_ZOOM }}
        mapStyle={MAP_STYLE}
        onClick={(e) => onMapClick?.(e.lngLat.lat, e.lngLat.lng)}
      >
        <NavigationControl position="bottom-right" showCompass={false} />
        <GeolocateControl
          position="bottom-right"
          onGeolocate={(e) => onMyLocation?.(e.coords.latitude, e.coords.longitude)}
          onError={() =>
            setAlert({ message: "Nem sikerült meghatározni a helyzeted. Bökj a térképre, vagy keress címre!", severity: "warning" })
          }
        />
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            latitude={pin.latitude}
            longitude={pin.longitude}
            anchor="bottom"
            draggable={!!onPinDragEnd}
            onDragEnd={(e) => onPinDragEnd(e.lngLat.lat, e.lngLat.lng)}
          >
            <img src={PIN_IMAGES[pin.reportType] ?? PIN_IMAGES.Found} width={36} height={48} alt="" />
          </Marker>
        ))}
      </MapGL>
    </Box>
  );
};

export default Map;
