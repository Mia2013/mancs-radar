import { useEffect, useRef, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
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

const DogReportForm = () => {
  const { setAlert, isAuthenticated } = useAuth();

  const [breeds, setBreeds] = useState([]);
  const [reportType, setReportType] = useState("");
  const [breedType, setBreedType] = useState("Unknown");
  const [breed, setBreed] = useState(null);
  const [sex, setSex] = useState("Unknown");
  const [size, setSize] = useState("");
  const [colors, setColors] = useState([]);
  const [location, setLocation] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pinCode, setPinCode] = useState(null);

  const formRef = useRef();
  const nameRef = useRef();
  const chipNumberRef = useRef();
  const descriptionRef = useRef();
  const lastSeenAtRef = useRef();
  const contactInfoRef = useRef();

  useEffect(() => {
    getData(endpoints.getBreeds)
      .then((data) => setBreeds(data))
      .catch((e) =>
        setAlert({ message: e.message || "Hiba a fajták betöltése során!", severity: "error" })
      );
  }, []);

  const validateForm = (data) => {
    const errors = {};

    if (!data.reportType) {
      errors.reportType = "Válaszd ki, hogy elveszett vagy talált kutyáról van szó!";
    }

    if (data.chipNumber && data.chipNumber.length !== 15) {
      errors.chipNumber = "A chipszám 15 számjegyből áll!";
    }

    if (data.breedType === "Purebred" && !data.breedId) {
      errors.breed = "Fajtatiszta kutyánál a fajta megadása kötelező!";
    }

    if (!data.size) {
      errors.size = "A méret megadása kötelező!";
    }

    if (data.color.length === 0) {
      errors.colors = "Legalább egy színt válassz!";
    }

    if (!data.lastSeenAt) {
      errors.lastSeenAt = "Az időpont megadása kötelező!";
    } else if (dayjs(data.lastSeenAt).isAfter(dayjs())) {
      errors.lastSeenAt = "Az időpont nem lehet a jövőben!";
    }

    if (data.latitude == null || data.longitude == null) {
      errors.location = "Jelöld meg a térképen, hol láttad utoljára!";
    }

    return errors;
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

  const handleSubmit = (e) => {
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
      postalCode: location?.postalCode ?? null,
      street: location?.street ?? null,
      houseNumber: location?.houseNumber ?? null,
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

    postData(endpoints.createDogReport, formData)
      .then((result) => {
        if (result.data?.editPinCode) {
          const savedPins = JSON.parse(localStorage.getItem("mancsradar_editPins") || "{}");
          savedPins[result.data.id] = result.data.editPinCode;
          localStorage.setItem("mancsradar_editPins", JSON.stringify(savedPins));
          setPinCode(result.data.editPinCode);
        } else {
          setAlert({ message: "Sikeres bejelentés!", severity: "success" });
        }
        resetForm();
      })
      .catch((e) => setAlert({ message: e.message || "Hiba a bejelentés során!", severity: "error" }))
      .finally(() => setIsSubmitting(false));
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

    if (e.target.value === "Unknown") {
      setBreed(null);
    }
  };

  return (
    <Box component="section" sx={{ py: { xs: 2, md: 4 } }}>
      <Container maxWidth="lg">
        <Paper elevation={6} sx={{ p: { xs: 2, md: 3 } }}>
          <Stack
            spacing={1}
            sx={{ alignItems: "center", textAlign: "center", mb: 3 }}
          >
            <Chip
              label="KUTYA BEJELENTÉSE"
              color="secondary"
              sx={{ fontWeight: "bold" }}
            />
            <Typography sx={{ color: "text.secondary" }}>
              Minél több adatot adsz meg, annál könnyebb megtalálni az adatbázisban.
            </Typography>
          </Stack>

          <Box
            component="form"
            ref={formRef}
            noValidate
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
              <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                <FormControl fullWidth error={!!validationErrors.reportType}>
                  <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    value={reportType}
                    onChange={(e, value) => value && setReportType(value)}
                  >
                    {Object.entries(REPORT_TYPES).map(([key, label]) => (
                      <ToggleButton key={key} value={key} color={REPORT_TYPE_COLORS[key]} sx={{ fontWeight: 700 }}>
                        {label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  {validationErrors.reportType && (
                    <ValidationCaption message={validationErrors.reportType} />
                  )}
                </FormControl>

                <FormControl fullWidth>
                  <FormLabel>Nem</FormLabel>
                  <RadioGroup row value={sex} onChange={(e) => setSex(e.target.value)}>
                    {Object.entries(DOG_SEXES).map(([key, label]) => (
                      <FormControlLabel key={key} value={key} control={<Radio size="small" />} label={label} />
                    ))}
                  </RadioGroup>
                </FormControl>

                <FormControl fullWidth error={!!validationErrors.size}>
                  <FormLabel sx={{ mb: 1 }}>Méret*</FormLabel>
                  <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    color="primary"
                    value={size}
                    onChange={(e, value) => value && setSize(value)}
                  >
                    {Object.entries(DOG_SIZES).map(([key, label]) => (
                      <ToggleButton key={key} value={key}>
                        {label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  {validationErrors.size && (
                    <ValidationCaption message={validationErrors.size} />
                  )}
                </FormControl>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Név (ha ismert)"
                    inputRef={nameRef}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="Chipszám"
                    inputRef={chipNumberRef}
                    slotProps={{ htmlInput: { maxLength: 15 } }}
                    error={!!validationErrors.chipNumber}
                    helperText={validationErrors.chipNumber}
                  />
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    size="small"
                    type="datetime-local"
                    label="Mikor láttad utoljára?*"
                    inputRef={lastSeenAtRef}
                    defaultValue={dayjs().format("YYYY-MM-DDTHH:mm")}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { max: dayjs().format("YYYY-MM-DDTHH:mm") },
                    }}
                    error={!!validationErrors.lastSeenAt}
                    helperText={validationErrors.lastSeenAt}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label={isAuthenticated ? "Elérhetőség" : "Elérhetőség*"}
                    placeholder="Telefonszám vagy e-mail cím"
                    inputRef={contactInfoRef}
                    slotProps={{ htmlInput: { maxLength: 200 } }}
                  />
                </Stack>
              </Stack>

              <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                <FormControl fullWidth>
                  <FormLabel>Fajta</FormLabel>
                  <RadioGroup row value={breedType} onChange={handleBreedTypeChange}>
                    {Object.entries(BREED_TYPES).map(([key, label]) => (
                      <FormControlLabel key={key} value={key} control={<Radio size="small" />} label={label} />
                    ))}
                  </RadioGroup>
                </FormControl>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Autocomplete
                    fullWidth
                    size="small"
                    options={breeds}
                    value={breed}
                    onChange={handleBreedChange}
                    getOptionLabel={(option) => option.name}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    disabled={breedType === "Unknown"}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={breedType === "Mixed" ? "Melyik fajtára hasonlít?" : "Fajta*"}
                        error={!!validationErrors.breed}
                        helperText={validationErrors.breed}
                      />
                    )}
                  />
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Színek*"
                    value={colors}
                    onChange={(e) => setColors(e.target.value)}
                    slotProps={{
                      select: {
                        multiple: true,
                        renderValue: (selected) => selected.map((key) => DOG_COLORS[key].label).join(", "),
                      },
                    }}
                    error={!!validationErrors.colors}
                    helperText={validationErrors.colors}
                  >
                    {Object.entries(DOG_COLORS).map(([key, value]) => (
                      <MenuItem key={key} value={key}>
                        {value.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                <TextField
                  fullWidth
                  multiline
                  size="small"
                  rows={5}
                  label="Leírás"
                  placeholder="Különleges ismertetőjelek, nyakörv, viselkedés..."
                  inputRef={descriptionRef}
                />
              </Stack>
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

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={<PetsIcon />}
              sx={{ py: 1 }}
            >
              {isSubmitting ? "Beküldés..." : "Kutya bejelentése"}
            </Button>
          </Box>
        </Paper>

        <Dialog open={!!pinCode}>
          <DialogTitle>Sikeres bejelentés!</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Regisztráció nélkül a bejelentés módosítása vagy törlése csak az alábbi PIN kóddal lehetséges. Kérjük, írja fel a PIN kódot!
            </DialogContentText>
            <Typography variant="h3" sx={{ textAlign: "center", fontWeight: 700, letterSpacing: 8, mt: 2 }}>
              {pinCode}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => setPinCode(null)}>
              Felírtam
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default DogReportForm;
