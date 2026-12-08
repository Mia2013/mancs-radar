import { Box } from "@mui/material";

const MapPin = ({ x, y, size, dimAt, color, image, selected }) => {
  return (
    <g transform={`translate(${x} ${y})`} opacity="1">
      {dimAt && (
        <animate
          attributeName="opacity"
          to="0.3"
          dur="0.6s"
          begin={`${dimAt}ms`}
          fill="freeze"
        />
      )}
      {selected && (
        <Box component="g" sx={{ color }}>
          <ellipse cx={0} cy={0} rx={size * 0.5} ry={size * 0.18} fill="none" stroke="currentColor" strokeWidth="3">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
          </ellipse>
        </Box>
      )}
      <image
        href={image}
        x={-size / 2}
        y={(-size * 51) / 40}
        width={size}
        height={(size * 53) / 40}
      />
    </g>
  );
};

export default MapPin;
