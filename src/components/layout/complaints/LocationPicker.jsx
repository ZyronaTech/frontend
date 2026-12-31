
import { useRef, useState } from "react";
import { MapPin, Navigation, LoaderCircle } from "lucide-react";

function LocationPicker({ value, onChange }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const location = value || {
        address: "",
        latitude: null,
        longitude: null,
    };

    // GPS answers later, so read the newest form value, not the one at click time
    const latest = useRef(location);
    latest.current = location;

    // Save coordinates only when both typed values are valid
    const typeCoordinate = (key, text) => {
        const next = { ...location, [key]: text };
        const lat = Number(next.latText || NaN);
        const lng = Number(next.lngText || NaN);
        const valid = Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
        onChange({ ...next, latitude: valid ? lat : null, longitude: valid ? lng : null });
    };

    const detectLocation = () => {
        setError("");

        if (!navigator.geolocation) {
            setError("Geolocation is not supported by this browser.");
            return;
        }

        setLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;

                onChange({
                    ...latest.current,
                    latitude,
                    longitude,
                    latText: latitude.toFixed(6),
                    lngText: longitude.toFixed(6),
                });

                setLoading(false);
            },
            (geoError) => {
                const messages = {
                    1: "Location permission denied. Enter your location manually.",
                    2: "Unable to determine your location. Try manual entry.",
                    3: "Location request timed out. Please try again.",
                };

                setError(
                    messages[geoError.code] ||
                    "Unable to detect your location."
                );

                setLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };

    const handleAddressChange = (event) => {
        onChange({
            ...location,
            address: event.target.value,
        });
    };

    return (
        <div className="space-y-4">
            <button
                type="button"
                onClick={detectLocation}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 font-semibold text-brand transition hover:bg-blue-100 disabled:opacity-60"
            >
                {loading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                ) : (
                    <Navigation size={18} />
                )}

                {loading ? "Detecting location..." : "Detect my location"}
            </button>

            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
                {[["latText", "Latitude", "17.6599"], ["lngText", "Longitude", "75.9064"]].map(([key, label, example]) => (
                    <label key={key} className="block text-sm font-semibold text-slate-700">
                        {label}
                        <input
                            type="number"
                            step="any"
                            value={location[key] ?? ""}
                            onChange={(event) => typeCoordinate(key, event.target.value)}
                            placeholder={`Example: ${example}`}
                            className="field mt-1 font-normal"
                        />
                    </label>
                ))}
            </div>

            {location.latitude !== null &&
                location.longitude !== null && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                        <div className="flex items-center gap-2 font-semibold text-green-800">
                            <MapPin size={18} />
                            Coordinates set
                        </div>

                        <p className="mt-2 text-sm text-green-700">
                            Latitude: {location.latitude.toFixed(6)}
                        </p>

                        <p className="text-sm text-green-700">
                            Longitude: {location.longitude.toFixed(6)}
                        </p>
                    </div>
                )}

            <div>
                <label
                    htmlFor="complaint-address"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                >
                    Location / Address
                </label>

                <textarea
                    id="complaint-address"
                    rows={3}
                    value={location.address}
                    onChange={handleAddressChange}
                    placeholder="Enter area, street, landmark or full address"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>
        </div>
    );
}

export default LocationPicker;
