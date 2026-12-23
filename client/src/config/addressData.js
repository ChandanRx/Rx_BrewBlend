export const CITY_PINCODES = {
  Ahmedabad: ["380001", "380006", "380009", "380015", "380054", "382421"],
  Surat: ["395001", "395003", "395007", "395009", "394210"],
  Vadodara: ["390001", "390007", "390011", "390019", "390020"],
  Rajkot: ["360001", "360002", "360005", "360007"],
  Gandhinagar: ["382010", "382016", "382021", "382421"],
  Mumbai: ["400001", "400050", "400053", "400076", "400101"],
  Pune: ["411001", "411004", "411014", "411038", "411057"],
  Delhi: ["110001", "110016", "110024", "110049", "110075"],
  Bengaluru: ["560001", "560034", "560038", "560066", "560102"],
};

export const detectBrowserAddress = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const addr = data.address || {};

          const detectedStreet = [addr.road, addr.suburb || addr.neighbourhood]
            .filter(Boolean)
            .join(", ");
          const rawCity = addr.city || addr.town || addr.state_district || addr.county || "";
          const matchedCity =
            Object.keys(CITY_PINCODES).find((c) =>
              rawCity.toLowerCase().includes(c.toLowerCase())
            ) || rawCity;
          const detectedPin = (addr.postcode || "").replace(/\D/g, "").slice(0, 6);

          resolve({
            street: detectedStreet,
            city: matchedCity,
            pin: detectedPin || CITY_PINCODES[matchedCity]?.[0] || "",
          });
        } catch {
          reject(new Error("Failed to fetch address from location"));
        }
      },
      () => reject(new Error("Location permission denied"))
    );
  });
