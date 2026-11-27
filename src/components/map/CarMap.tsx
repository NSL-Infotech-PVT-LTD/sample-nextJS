import React, { useEffect, useRef } from 'react';

interface MarkerData {
  id: number | string;
  lat: number;
  lng: number;
  title?: string;
  iconUrl?: string;
}

interface GoogleMapProps {
  center: { lat: number; lng: number };
  zoom: number;
  agentMarkers: MarkerData[];
  deliveryMarkers: MarkerData[];
}

const GoogleMap: React.FC<GoogleMapProps> = ({ center, zoom, agentMarkers, deliveryMarkers }) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Map<string | number, google.maps.Marker>>(new Map());
  const mapDivRef = useRef<HTMLDivElement>(null);

  // Initialize map
  useEffect(() => {
    if (!window.google) return;
    if (!mapDivRef.current) return;

    if (!mapRef.current) {
      mapRef.current = new window.google.maps.Map(mapDivRef.current, {
        center,
        zoom,
      });
    } else {
      mapRef.current.setCenter(center);
      mapRef.current.setZoom(zoom);
    }
  }, [center, zoom]);

  // Update markers whenever props change
  useEffect(() => {
    if (!mapRef.current) return;

    // Helper to update or create marker
    function updateMarkers(markers: MarkerData[], iconDefault: string) {
      // Track current marker ids for clean up
      const currentIds = new Set(markers.map(m => m.id));

      // Remove markers not in current list
      for (const [id, marker] of markersRef.current.entries()) {
        if (!currentIds.has(id)) {
          marker.setMap(null);
          markersRef.current.delete(id);
        }
      }

      // Add or update markers
      markers.forEach(markerData => {
        let marker = markersRef.current.get(markerData.id);
        const position = new window.google.maps.LatLng(markerData.lat, markerData.lng);
        if (marker) {
          marker.setPosition(position);
        } else {
          marker = new window.google.maps.Marker({
            position,
            map: mapRef.current!,
            title: markerData.title,
            icon: markerData.iconUrl || iconDefault,
          });
          markersRef.current.set(markerData.id, marker);
        }
      });
    }

    // Update agent markers - blue car icon example
    updateMarkers(agentMarkers, 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png');

    // Update delivery markers - red pin icon example
    updateMarkers(deliveryMarkers, 'https://maps.google.com/mapfiles/ms/icons/red-dot.png');

  }, [agentMarkers, deliveryMarkers]);

  return <div ref={mapDivRef} style={{ width: '100%', height: '600px' }} />;
};

export default GoogleMap;
