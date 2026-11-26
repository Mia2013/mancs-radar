import "../../utils/maplibre";
import MapGL, { GeolocateControl, Marker, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

import MapPin from "../Home/MapPin";
import { BUDAPEST_CENTER, REPORT_TYPE_COLORS } from "../../constants/constants";

const mapStyles = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
};

const DogPin = ({ dog, selected }) => {
  const size = selected ? 48 : 36;
  const height = size * 1.275;

  return (
    <svg
      width={size}
      height={height}
      viewBox={`${-size / 2} ${-height} ${size} ${height}`}
      style={{ display: "block", overflow: "visible", cursor: "pointer" }}
    >
      <title>{dog.name || "Ismeretlen kutya"}</title>
      <MapPin key={size} x={0} y={0} size={size} delay={0} color={`${REPORT_TYPE_COLORS[dog.reportType]}.main`} />
    </svg>
  );
};

const DogMap = ({ mapRef, dogs, mapStyle, selectedDog, onDogClick, onMoveEnd }) => {
  const handleMoveEnd = (e) => {
    const { lat, lng } = e.target.getCenter();
    onMoveEnd({ latitude: lat, longitude: lng });
  };

  return (
    <MapGL
      ref={mapRef}
      initialViewState={{ ...BUDAPEST_CENTER, zoom: 11.5 }}
      mapStyle={mapStyles[mapStyle]}
      style={{ position: "absolute", inset: 0 }}
      onClick={() => onDogClick(null)}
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
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            onDogClick(dog);
          }}
        >
          <DogPin dog={dog} selected={selectedDog?.id === dog.id} />
        </Marker>
      ))}
    </MapGL>
  );
};

export default DogMap;
