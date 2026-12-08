import "../../utils/maplibre";
import MapGL, { GeolocateControl, Marker, NavigationControl, Popup } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { Box } from "@mui/material";

import MapPin from "../Home/MapPin";
import DogCard from "./DogCard";
import { BUDAPEST_CENTER, PIN_IMAGES, REPORT_TYPE_COLORS } from "../../constants/constants";

const mapStyles = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
};

const DogPin = ({ dog, selected }) => {
  const size = 36;
  const height = size * 1.275;
  const color = `${REPORT_TYPE_COLORS[dog.reportType]}.main`;

  return (
    <svg
      width={size}
      height={height}
      viewBox={`${-size / 2} ${-height} ${size} ${height}`}
      style={{ display: "block", overflow: "visible", cursor: "pointer" }}
    >
      <title>{dog.name || "Ismeretlen kutya"}</title>
      {selected && (
        <Box component="g" sx={{ color }}>
          <ellipse cx={0} cy={0} rx={size * 0.5} ry={size * 0.18} fill="none" stroke="currentColor" strokeWidth="3">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
          </ellipse>
        </Box>
      )}
      <MapPin x={0} y={0} size={size} delay={0} color={color} image={PIN_IMAGES[dog.reportType]} />
    </svg>
  );
};

const SPREAD_RADIUS = 12;

const positionKey = (dog) => `${dog.latitude},${dog.longitude}`;

const DogMap = ({ mapRef, dogs, mapStyle, selectedDog, onDogClick, onMoveEnd }) => {
  const dogsByPosition = Object.groupBy(dogs, positionKey);

  const getOffset = (dog) => {
    const samePosition = dogsByPosition[positionKey(dog)];
    if (samePosition.length === 1) return [0, 0];
    const angle = (2 * Math.PI * samePosition.indexOf(dog)) / samePosition.length;
    return [Math.cos(angle) * SPREAD_RADIUS, Math.sin(angle) * SPREAD_RADIUS];
  };

  const shownSelectedDog = dogs.find((dog) => dog.id === selectedDog?.id);
  const selectedOffset = shownSelectedDog ? getOffset(shownSelectedDog) : [0, 0];

  const handleMoveEnd = (e) => {
    const bounds = e.target.getBounds();
    onMoveEnd({
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    });
  };

  return (
    <MapGL
      ref={mapRef}
      initialViewState={{ ...BUDAPEST_CENTER, zoom: 11.5 }}
      mapStyle={mapStyles[mapStyle]}
      style={{ position: "absolute", inset: 0 }}
      onClick={() => onDogClick(null)}
      onLoad={handleMoveEnd}
      onMoveEnd={handleMoveEnd}
    >
      <NavigationControl position="bottom-right" showCompass={false} />
      <GeolocateControl position="bottom-right" />
      {dogs.map((dog) => (
        <Marker
          key={dog.id}
          latitude={dog.latitude}
          longitude={dog.longitude}
          anchor="bottom"
          offset={getOffset(dog)}
          style={{ zIndex: selectedDog?.id === dog.id ? 1 : 0 }}
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            onDogClick(dog);
          }}
        >
          <DogPin dog={dog} selected={selectedDog?.id === dog.id} />
        </Marker>
      ))}
      {shownSelectedDog && (
        <Popup
          latitude={shownSelectedDog.latitude}
          longitude={shownSelectedDog.longitude}
          anchor="left"
          offset={[selectedOffset[0] + 24, selectedOffset[1] - 23]}
          closeButton={false}
          closeOnClick={false}
          maxWidth="none"
        >
          <DogCard dog={shownSelectedDog} />
        </Popup>
      )}
    </MapGL>
  );
};

export default DogMap;
