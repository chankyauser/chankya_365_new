import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function LocationMap({ location, onPick }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;
    const initial = location || { lat: 18.99134, lon: 73.11367 };
    const map = L.map(containerRef.current, { zoomControl: true }).setView(
      [initial.lat, initial.lon],
      location ? 16 : 13,
    );
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles © Esri", maxZoom: 19 },
    ).addTo(map);
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Labels © Esri", maxZoom: 19 },
    ).addTo(map);
    map.on("click", (event) =>
      onPickRef.current({ lat: event.latlng.lat, lon: event.latlng.lng }),
    );
    mapRef.current = map;
    if (location) markerRef.current = L.marker([location.lat, location.lon]).addTo(map);
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 120);
    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !location) return;
    const point = [location.lat, location.lon];
    map.flyTo(point, Math.max(map.getZoom(), 16), { duration: 0.35 });
    if (markerRef.current) markerRef.current.setLatLng(point);
    else markerRef.current = L.marker(point).addTo(map);
  }, [location?.lat, location?.lon]);

  return (
    <div
      ref={containerRef}
      className="map-frame"
      role="application"
      aria-label="ठिकाण निवडण्यासाठी नकाशावर टॅप करा"
    />
  );
}
