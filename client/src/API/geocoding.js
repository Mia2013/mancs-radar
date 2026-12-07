const NOMINATIM_URL = "https://nominatim.openstreetmap.org";

const COMMON_PARAMS = {
    format: "jsonv2",
    addressdetails: "1",
    "accept-language": "hu",
};

const request = async (path, params) => {
    const query = new URLSearchParams({ ...COMMON_PARAMS, ...params });
    const response = await fetch(`${NOMINATIM_URL}/${path}?${query}`);
    if (!response.ok) {
        throw new Error("A címkereső szolgáltatás nem érhető el!");
    }
    return response.json();
};

const toLocation = (result) => {
    const address = result.address ?? {};
    const city = address.city ?? address.town ?? address.village ?? address.municipality ?? null;
    const district = address.borough ?? address.city_district ?? address.suburb ?? null;
    const street = [address.road, address.house_number].filter(Boolean).join(" ");
    const label = [street, district, city].filter(Boolean).join(", ") || result.display_name;

    return {
        latitude: Number(result.lat),
        longitude: Number(result.lon),
        city,
        district,
        label,
        postalCode: address.postcode ?? null,
        street: address.road ?? null,
        houseNumber: address.house_number ?? null,
    };
};

export const searchAddress = async (searchText) => {
    const results = await request("search", {
        q: searchText,
        countrycodes: "hu",
        limit: "1",
    });
    return results.length > 0 ? toLocation(results[0]) : null;
};

export const reverseGeocode = async (latitude, longitude) => {
    const result = await request("reverse", {
        lat: latitude,
        lon: longitude,
        zoom: "18",
    });
    if (result.error) {
        return { city: null, district: null, label: null, postalCode: null, street: null, houseNumber: null };
    }
    const { city, district, label, postalCode, street, houseNumber } = toLocation(result);
    return { city, district, label, postalCode, street, houseNumber };
};
