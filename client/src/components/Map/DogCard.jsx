import { Link } from "react-router";
import { Avatar, Card, CardHeader, Chip, IconButton, Stack, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";

import { DOG_SIZES, REPORT_TYPE_COLORS, REPORT_TYPES } from "../../constants/constants";
import dayjs from "../../utils/dayjs";

const DogCard = ({ dog }) => {
  const place = [dog.district, dog.city].filter(Boolean).join(", ");
  const details = [place, dog.breedName || DOG_SIZES[dog.size], dayjs(dog.lastSeenAt).fromNow()]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card
      elevation={12}
      sx={{
        position: "absolute",
        zIndex: 2,
        bottom: { xs: 56, md: 64 },
        left: { xs: 12, md: "50%" },
        right: { xs: 12, md: "auto" },
        transform: { md: "translateX(-50%)" },
        width: { md: 400 },
      }}
    >
      <CardHeader
        avatar={
          <Avatar variant="rounded" sx={{ width: 64, height: 64 }}>
            <PhotoCameraOutlinedIcon />
          </Avatar>
        }
        title={
          <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
            <Chip
              label={REPORT_TYPES[dog.reportType]}
              color={REPORT_TYPE_COLORS[dog.reportType]}
              size="small"
            />
            <Typography variant="h6">{dog.name || "Ismeretlen kutya"}</Typography>
          </Stack>
        }
        subheader={details}
        action={
          <IconButton component={Link} to={`/pet/${dog.id}`} aria-label="Részletek">
            <ChevronRightIcon />
          </IconButton>
        }
        sx={{ "& .MuiCardHeader-action": { alignSelf: "center", m: 0 } }}
      />
    </Card>
  );
};

export default DogCard;
