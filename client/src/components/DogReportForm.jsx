import { useEffect, useRef, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import PetsIcon from "@mui/icons-material/Pets";
import dayjs from "dayjs";

import { useAuth } from "../provider/AuthProvider";
import { endpoints, getData, postData } from "../API/apiCalls";
import {
  BREED_TYPES,
  DOG_COLORS,
  DOG_SEXES,
  DOG_SIZES,
  REPORT_TYPE_COLORS,
  REPORT_TYPES,
} from "../constants/constants";
import ValidationCaption from "./ValidationCaption";
import LocationPicker from "./LocationPicker";

const DATETIME_INPUT_FORMAT = "YYYY-MM-DDTHH:mm";


const ColorDot = ({ color, size = 16, className }) => {
  return (
    <Box
      className={className}
      sx={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        border: 1,
        borderColor: "divider",
        flexShrink: 0,
      }}
    />
  );
};
const DogReportForm = () => {
  const { setAlert, isAuthenticated } = useAuth();

  const [breedsList, setBreedsList] = useState([]);
  const [reportType, setReportType] = useState("");
  const [breedType, setBreedType] = useState("Unknown");
  const [breed, setBreed] = useState(null);
  const [sex, setSex] = useState("Unknown");
  const [size, setSize] = useState("");
  const [colors, setColors] = useState([]);
  const [location, setLocation] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formRef = useRef();
  const nameRef = useRef();
  const chipNumberRef = useRef();
  const descriptionRef = useRef();
  const lastSeenAtRef = useRef();
  const contactInfoRef = useRef();

  useEffect(() => {
    getData(endpoints.getBreeds)
      .then((breeds) => setBreedsList(breeds))
      .catch((e) =>
        setAlert({
          message: e.message || "Hiba a fajták betöltése során!",
          severity: "error",
        })
      );
  }, []);

  const validateForm = (data) => {
    const errors = {};
    if (!data.reportType) errors.reportType = "Válaszd ki, hogy elveszett vagy talált kutyáról van szó!";
    if (data.chipNumber && data.chipNumber.length !== 15) errors.chipNumber = "A chipszám 15 számjegyből áll!";
    if (data.breedType === "Purebred" && !data.breedId) errors.breed = "Fajtatiszta kutyánál a fajta megadása kötelező!";
    if (!data.size) errors.size = "A méret megadása kötelező!";
    if (data.color.length === 0) errors.colors = "Legalább egy színt válassz!";
    if (data.latitude == null || data.longitude == null) errors.location = "Jelöld meg a térképen, hol láttad utoljára!";
    else if (dayjs(data.lastSeenAt).isAfter(dayjs())) errors.lastSeenAt = "Az időpont nem lehet a jövőben!";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = {
      reportType,
      name: nameRef.current.value.trim() || null,
      breedType,
      breedId: breed?.id ?? null,
      sex,
      size,
      color: colors,
      chipNumber: chipNumberRef.current.value.trim() || null,
      description: descriptionRef.current.value.trim() || null,
      latitude: location?.latitude ?? null,
      longitude: location?.longitude ?? null,
      city: location?.city ?? null,
      district: location?.district ?? null,
      lastSeenAt: lastSeenAtRef.current.value ? dayjs(lastSeenAtRef.current.value).toISOString() : null,
      contactInfo: contactInfoRef.current.value.trim() || null,
    };

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    setValidationErrors({});
    setIsSubmitting(true);

    await postData(endpoints.createDogReport, formData)
      .then((createdDog) => {
        const message = createdDog?.editPinCode
          ? `Sikeres bejelentés! Módosító PIN kód: ${createdDog.editPinCode}`
          : "Sikeres bejelentés!";
        setAlert({ message, severity: "success" });
        resetForm();
      })
      .catch((e) =>
        setAlert({
          message: e.message || "Hiba a bejelentés során!",
          severity: "error",
        })
      )
      .finally(() => setIsSubmitting(false));
  };

  const resetForm = () => {
    formRef.current.reset();
    setReportType("");
    setBreedType("Unknown");
    setBreed(null);
    setSex("Unknown");
    setSize("");
    setColors([]);
    setLocation(null);
  };

  const handleBreedChange = (e, value) => {
    setBreed(value);
    if (value) {
      setSize(value.size);
      setColors(value.colors);
    }
  };

  const handleBreedTypeChange = (e) => {
    setBreedType(e.target.value);
    if (e.target.value === "Unknown") setBreed(null);
  };

  return (
    <Box component="section" sx={{ py: { xs: 4, md: 8 } }}>
      <Container maxWidth="lg">
        <Paper elevation={6} sx={{ p: { xs: 3, md: 5 } }}>
          <Box component="form" ref={formRef} noValidate onSubmit={handleSubmit}>
            <Stack
              spacing={2}
              sx={{ alignItems: "center", textAlign: "center", mb: 4 }}
            >
              <Chip
                label="KUTYA BEJELENTÉSE"
                color="secondary"
                sx={{ fontWeight: "bold", py: 2, px: 4, fontSize: "1.25rem" }}
              />
              <Typography sx={{ color: "text.secondary" }}>
                Minél több adatot adsz meg, annál könnyebb megtalálni az adatbázisban.
              </Typography>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
              <Stack spacing={3} sx={{ flex: 1, minWidth: 0 }}>
              <FormControl fullWidth error={!!validationErrors.reportType}>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  value={reportType}
                  onChange={(e, value) => value && setReportType(value)}
                >
                  {Object.entries(REPORT_TYPES).map(([key, value]) => (
                    <ToggleButton
                      key={key}
                      value={key}
                      color={REPORT_TYPE_COLORS[key]}
                      sx={{ py: 1.5, fontWeight: 700 }}
                    >
                      {value}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                {validationErrors.reportType && (
                  <ValidationCaption message={validationErrors.reportType} />
                )}
              </FormControl>


              <FormControl  sx={{pl: 1}}>
                <FormLabel id="sex-label">Nem</FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="sex-label"
                  name="sex"
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                >
                  {Object.entries(DOG_SEXES).map(([key, value]) => (
                    <FormControlLabel key={key} value={key} control={<Radio />} label={value} />
                  ))}
                </RadioGroup>
              </FormControl>

              <FormControl fullWidth error={!!validationErrors.size}>
                <FormLabel sx={{ mb: 1, pl:1 }}>Méret*</FormLabel>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  color="primary"
                  value={size}
                  onChange={(e, value) => value && setSize(value)}
                >
                  {Object.entries(DOG_SIZES).map(([key, value]) => (
                    <ToggleButton key={key} value={key}>
                      {value}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                {validationErrors.size && <ValidationCaption message={validationErrors.size} />}
              </FormControl>
                            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="Név (ha ismert)"
                  inputRef={nameRef}
                  error={!!validationErrors.name}
                  helperText={validationErrors.name}
                />
                <TextField
                  fullWidth
                  label="Chipszám"
                  inputRef={chipNumberRef}
                  slotProps={{ htmlInput: { maxLength: 15, minLength: 15 } }}
                  error={!!validationErrors.chipNumber}
                  helperText={validationErrors.chipNumber}
                />
              </Stack>
              </Stack>

               <Stack spacing={3} sx={{ flex: 1, minWidth: 0 }}>
              <FormControl>
                <FormLabel id="breed-type-label">Fajta</FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="breed-type-label"
                  name="breedType"
                  value={breedType}
                  onChange={handleBreedTypeChange}
                >
                  {Object.entries(BREED_TYPES).map(([key, value]) => (
                    <FormControlLabel key={key} value={key} control={<Radio />} label={value} />
                  ))}
                </RadioGroup>
              </FormControl>

              <Autocomplete
                fullWidth
                options={breedsList}
                value={breed}
                onChange={handleBreedChange}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                disabled={breedType === "Unknown"}
                loading={breedsList.length === 0}
                loadingText="Fajták betöltése..."
                noOptionsText="Nincs ilyen fajta"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={breedType === "Mixed" ? "Melyik fajtára hasonlít?" : "Fajta*"}
                    error={!!validationErrors.breed}
                    helperText={validationErrors.breed}
                  />
                )}
              />


              <FormControl fullWidth error={!!validationErrors.colors}>
                <InputLabel id="colors-label">Színek*</InputLabel>
                <Select
                  labelId="colors-label"
                  multiple
                  value={colors}
                  onChange={(e) => setColors(e.target.value)}
                  input={<OutlinedInput label="Színek*" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((key) => (
                        <Chip
                          key={key}
                          size="small"
                          label={DOG_COLORS[key].label}
                          avatar={<ColorDot color={DOG_COLORS[key].color} />}
                        />
                      ))}
                    </Box>
                  )}
                >
                  {Object.entries(DOG_COLORS).map(([key, value]) => (
                    <MenuItem key={key} value={key}>
                      <Checkbox checked={colors.includes(key)} />
                      <ColorDot color={value.color} size={20} />
                      <ListItemText
                        primary={value.label}
                        secondary={breed?.colors.includes(key) ? "Jellemző a fajtára" : null}
                        sx={{ ml: 1.5 }}
                      />
                    </MenuItem>
                  ))}
                </Select>
                {validationErrors.colors && <ValidationCaption message={validationErrors.colors} />}
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={2}
                label="Leírás"
                placeholder="Különleges ismertetőjelek, nyakörv, viselkedés..."
                inputRef={descriptionRef}
              />
              
              </Stack>
              
            </Stack>

            <Stack spacing={3} sx={{ mt: 4 }}>
              
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Mikor láttad utoljára?*"
                  inputRef={lastSeenAtRef}
                  defaultValue={dayjs().format(DATETIME_INPUT_FORMAT)}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { max: dayjs().format(DATETIME_INPUT_FORMAT) },
                  }}
                  helperText={validationErrors.lastSeenAt}
                />
                <TextField
                  fullWidth
                  label={isAuthenticated ? "Elérhetőség" : "Elérhetőség*"}
                  placeholder="Telefonszám vagy e-mail cím"
                  inputRef={contactInfoRef}
                  slotProps={{ htmlInput: { maxLength: 200 } }}
                  helperText={validationErrors.contactInfo}
                />
              </Stack>
              <FormControl fullWidth error={!!validationErrors.location}>
                <FormLabel sx={{ mb: 1 }}>Hol láttad utoljára?*</FormLabel>
                <LocationPicker
                  value={location}
                  onChange={setLocation}
                  error={validationErrors.location}
                  reportType={reportType}
                />
              </FormControl>

            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={isSubmitting}
              startIcon={<PetsIcon />}
              sx={{ py: 1.5, mt: 4 }}
            >
              {isSubmitting ? "Beküldés..." : "Kutya bejelentése"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default DogReportForm;