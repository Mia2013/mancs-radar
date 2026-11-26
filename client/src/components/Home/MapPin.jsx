import { Box } from "@mui/material";

const MapPin = ({ x, y, size, delay, dimAt, color, image }) => {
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
      <Box component="g" sx={{ color }}>
        <ellipse
          rx={size * 1.6}
          ry={size * 0.55}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0"
        >
          <animate
            attributeName="rx"
            from={size * 0.16}
            to={size * 1.6}
            dur="1s"
            begin={`${delay}ms`}
            fill="freeze"
          />
          <animate
            attributeName="ry"
            from={size * 0.055}
            to={size * 0.55}
            dur="1s"
            begin={`${delay}ms`}
            fill="freeze"
          />
          <animate
            attributeName="opacity"
            values="0;1;0"
            keyTimes="0;0.2;1"
            dur="1s"
            begin={`${delay}ms`}
            fill="freeze"
          />
        </ellipse>
        <g transform="scale(0)">
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0;1.1;1"
            keyTimes="0;0.7;1"
            dur="0.5s"
            begin={`${delay}ms`}
            fill="freeze"
          />
          <image
            href={image}
            x={-size / 2}
            y={(-size * 51) / 40}
            width={size}
            height={(size * 53) / 40}
          />
        </g>
      </Box>
    </g>
  );
};

export default MapPin;
