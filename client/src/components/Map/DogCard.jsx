import { Link } from "react-router";
import { Card, CardHeader, Chip, IconButton, Stack, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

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
      sx={{ width: 320 }}
    >
      <CardHeader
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
          <IconButton component={Link} to={`/dog/${dog.id}`} aria-label="Részletek">
            <ChevronRightIcon />
          </IconButton>
        }
        sx={{ "& .MuiCardHeader-action": { alignSelf: "center", m: 0 } }}
      />
    </Card>
  );
};

export default DogCard;
