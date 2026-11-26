export const ROLES = {
    GUEST: "guest",
    USER: "user",
    ADMIN: "admin",
    SHELTER: "shelter",
};

 
export const ALL_ROLES = Object.values(ROLES);


export const BREED_TYPES = {
    Purebred: "Fajtatiszta",
    Mixed: "Keverék",
    Unknown: "Nem tudom",
};

export const REPORT_TYPES = {
    Lost: "Elveszett",
    Found: "Talált",
};

export const REPORT_TYPE_COLORS = {
    Lost: "seeker",
    Found: "primary",
};

export const PIN_IMAGES = {
    Lost: "/pin-lost.svg",
    Found: "/pin-found.svg",
    Match: "/pin-match.svg",
};

export const DOG_SEXES = {
    Male: "Kan",
    Female: "Szuka",
    Unknown: "Nem tudom",
};

export const DOG_SIZES = {
    Small: "Kicsi",
    Medium: "Közepes",
    Large: "Nagy",
};

export const DOG_COLORS = {
    Black: { label: "Fekete", color: "#151515" },
    White: { label: "Fehér", color: "#FFFFFF" },
    Brown: { label: "Barna", color: "#7B4A2A" },
    Grey: { label: "Szürke", color: "#9E9E9E" },
    Gold: { label: "Sárga", color: "#E3B04B" },
    Red: { label: "Vörös", color: "#B5532A" },
    Brindle: { label: "Csíkos", color: "repeating-linear-gradient(45deg, #5A3A1E 0 4px, #C99A5B 4px 8px)" },
};

export const BUDAPEST_CENTER = { latitude: 47.4979, longitude: 19.0402 };

export const REPORT_TYPE_COLORS = {
    Lost: "seeker",
    Found: "primary",
};


export const GEOLOCATION_ERROR_MESSAGES = (error) => {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "A helymeghatározás le van tiltva. Bökj a térképre, vagy keress címre!";
    case error.TIMEOUT:
      return "A helymeghatározás túl sokáig tartott. Próbáld újra, vagy bökj a térképre!";
    default:
      return "Nem sikerült meghatározni a helyzeted. Bökj a térképre, vagy keress címre!";
  }
};