import { useEffect, useRef } from "react";

type LatLngLiteral = { lat: number; lng: number };

type AdvancedMarkerProps = {
  position: LatLngLiteral;
  map: google.maps.Map | null;
  title?: string;
  onClick?: () => void;
  onLoad?: () => void;
  zIndex?: number;
};

const AdvancedMarker = ({
  position,
  map,
  title,
  onClick,
  onLoad,
  zIndex = 0,
}: AdvancedMarkerProps) => {
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
useEffect(() => {
  if (!map || !position) return;

  markerRef.current = new google.maps.marker.AdvancedMarkerElement({
    position,
    map,
    title,
    zIndex,
  });

  if (onClick) {
    markerRef.current.addListener("click", onClick);
  }

  if (onLoad) {
    onLoad();
  }

  // Cleanup on unmount
  return () => {
    if (markerRef.current) {
      markerRef.current.map = null;  // <-- Correct way for AdvancedMarkerElement
    }
  };
}, [map, position, title, onClick, onLoad, zIndex]);


  useEffect(() => {
    if (markerRef.current && position) {
      markerRef.current.position = position;
    }
  }, [position]);

  return null;
};

export default AdvancedMarker;
