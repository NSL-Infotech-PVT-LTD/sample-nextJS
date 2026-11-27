// import React, { useEffect, useRef, useState } from "react";
// import { io } from "socket.io-client";

// // --- ENV CONFIG ---
// const SOCKET_SERVER_URL =
//   process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "ws://localhost:3001";
// const GOOGLE_MAPS_API_KEY =
//   process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "AIzaSyCXMuFC8Hu6WSEHN-HO94D3CXLkaJbuqqs";

// interface AdminLiveMapProps {
//   senderId: string | null;
// }

// const AdminLiveMap: React.FC<AdminLiveMapProps> = ({ senderId }) => {
//   const mapRef = useRef<google.maps.Map | null>(null);
//   const markersRef = useRef<Map<number, google.maps.Marker>>(new Map());
//   const polylinesRef = useRef<Map<number, google.maps.Polyline>>(new Map());
//   const pathsRef = useRef<Map<number, google.maps.LatLngLiteral[]>>(new Map());
//   const mapContainerRef = useRef<HTMLDivElement>(null);
//   const [mapLoaded, setMapLoaded] = useState(false);

//   // --- Load Google Maps API ---
//   useEffect(() => {
//     if (!window.google) {
//       if (!GOOGLE_MAPS_API_KEY) {
//         console.error("Google Maps API key is missing.");
//         return;
//       }
//       const script = document.createElement("script");
//       script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
//       script.async = true;
//       script.defer = true;
//       script.onload = () => setMapLoaded(true);
//       document.head.appendChild(script);

//       return () => {
//         document.head.removeChild(script);
//       };
//     } else {
//       setMapLoaded(true);
//     }
//   }, []);

//   // --- Initialize Map ---
//   useEffect(() => {
//     if (!mapLoaded || !mapContainerRef.current) return;

//     if (!mapRef.current) {
//       mapRef.current = new window.google.maps.Map(mapContainerRef.current, {
//         center: { lat: 20, lng: 77 },
//         zoom: 5,
//       });
//     }
//   }, [mapLoaded]);

//   // --- Socket.IO Connection ---
//   useEffect(() => {
//     if (typeof window === "undefined" || !senderId) return;

//     const token = localStorage.getItem("token");
//     if (!token) return;

//     const socket = io(
//       SOCKET_SERVER_URL.replace(/^ws:/, "http:").replace(/^wss:/, "https:") +
//         "/admin",
//       {
//         auth: { token },
//         transports: ["websocket", "polling"],
//       }
//     );

//     socket.on("connect", () => {
//       console.log("Admin connected:", socket.id);
//       socket.emit("trackEntity", String(senderId));
//     });
// socket.on("locationUpdate", (payload) => {
//   console.log("Raw payload:", payload); // 🔎 Debug

//   if (!payload) return;

//   // Support both formats: {lat,lng} OR {Data:{lat,lng}}
//   const coords = payload.lat && payload.lng ? payload : payload.Data;
//   if (!coords) return;

//   const lat = Number(coords.lat);
//   const lng = Number(coords.lng);

//   if (!isFinite(lat) || !isFinite(lng)) {
//     console.warn("Invalid coordinates:", coords);
//     return;
//   }

//   const agentKey = payload.agentId || payload.entityId || 0;
//   const key = Number(agentKey);

//   let marker = markersRef.current.get(key);
//   let path = pathsRef.current.get(key) || [];

//   path.push({ lat, lng });
//   pathsRef.current.set(key, path);

//   const lastPos = path[path.length - 1];
//   if (!lastPos) return;

//   if (!marker) {
//     marker = new google.maps.Marker({
//       position: lastPos,
//       map: mapRef.current,
//       title: `Agent ${key}`,
//     });
//     markersRef.current.set(key, marker);
//   } else {
//     marker.setPosition(lastPos);
//   }

//   let polyline = polylinesRef.current.get(key);
//   if (!polyline) {
//     polyline = new google.maps.Polyline({
//       path,
//       geodesic: true,
//       strokeColor: "#4285F4",
//       strokeOpacity: 1.0,
//       strokeWeight: 3,
//       map: mapRef.current,
//     });
//     polylinesRef.current.set(key, polyline);
//   } else {
//     polyline.setPath(path);
//   }

//   mapRef.current?.panTo(lastPos);
// });


//     return () => {
//       socket.emit("stopTracking", String(senderId));
//       if (socket.connected) socket.disconnect();
//     };
//   }, [senderId, mapLoaded]);

//   return (
//     <div>
//       <h3 className="text-lg font-semibold mb-4">Live Agent Locations</h3>
//       <div
//         ref={mapContainerRef}
//         style={{ height: "400px", width: "100%", borderRadius: 8 }}
//         className="mb-8"
//       />
//     </div>
//   );
// };

// export default AdminLiveMap;
// 


import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

// --- ENV CONFIG ---
const SOCKET_SERVER_URL =
  process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "http://localhost:3001";
const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "AIzaSyCXMuFC8Hu6WSEHN-HO94D3CXLkaJbuqqs";

interface AdminLiveMapProps {
  agentId: string | null; // 👈 this is DeliveryAgent id now
}

const AdminLiveMap: React.FC<AdminLiveMapProps> = ({ agentId }) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Map<number, google.maps.Marker>>(new Map());
  const polylinesRef = useRef<Map<number, google.maps.Polyline>>(new Map());
  const pathsRef = useRef<Map<number, google.maps.LatLngLiteral[]>>(new Map());
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // --- Load Google Maps API ---
  useEffect(() => {
    if (!window.google) {
      if (!GOOGLE_MAPS_API_KEY) {
        console.error("Google Maps API key is missing.");
        return;
      }
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=geometry,directions`;
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      document.head.appendChild(script);

      return () => {
        document.head.removeChild(script);
      };
    } else {
      setMapLoaded(true);
    }
  }, []);

  // --- Initialize Map ---
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = new window.google.maps.Map(mapContainerRef.current, {
        center: { lat: 20, lng: 77 },
        zoom: 5,
      });
    }
  }, [mapLoaded]);

  // --- Socket.IO Connection ---
  useEffect(() => {
    if (!mapLoaded || !agentId) return;

    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("⚠️ No token found in localStorage");
      return;
    }

    const socket = io(`${SOCKET_SERVER_URL}/admin`, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Admin connected:", socket.id);

      // 👉 Join live updates for this delivery agent
      socket.emit("watchAgent", { agentId });
    });

    socket.on("locationUpdate", (payload) => {
      console.log("📡 Location update:", payload);

      if (!payload) return;

      const lat = Number(payload.lat);
      const lng = Number(payload.lng);
      const key = Number(payload.agentId); // use agentId from backend

      if (!isFinite(lat) || !isFinite(lng)) return;

      const newPos = { lat, lng };

      // Get current path for this agent
      let path = pathsRef.current.get(key) || [];

      if (path.length === 0) {
        // First point, just add it
        path.push(newPos);
        pathsRef.current.set(key, path);

        // Create marker
        const marker = new google.maps.Marker({
          position: newPos,
          map: mapRef.current,
          title: `Agent ${key}`,
        });
        markersRef.current.set(key, marker);

        // Create polyline
        const polyline = new google.maps.Polyline({
          path: [newPos],
          geodesic: true,
          strokeColor: "#4285F4",
          strokeOpacity: 1.0,
          strokeWeight: 3,
          map: mapRef.current,
        });
        polylinesRef.current.set(key, polyline);

        // Pan to new position
        mapRef.current?.panTo(newPos);
      } else {
        // Subsequent points, get route from last position to new position
        const prevPos = path[path.length - 1];
        const directionsService = new google.maps.DirectionsService();

            directionsService.route(
              {
                origin: prevPos,
                destination: newPos,
                travelMode: google.maps.TravelMode.DRIVING,
              },
              (result, status) => {
                console.log("DirectionsService status:", status, "result:", result);
                if (
                  status === "OK" &&
                  result &&
                  result.routes &&
                  result.routes.length > 0 &&
                  result.routes[0].overview_polyline &&
                  typeof (result.routes[0].overview_polyline as unknown as { points: any }).points === "string"
                ) {
                  const polylineStr = (result.routes[0].overview_polyline as unknown as { points: any }).points;
                  const decoded = google.maps.geometry.encoding.decodePath(polylineStr);
                  const decodedPath = decoded.map((latLng) => ({ lat: latLng.lat(), lng: latLng.lng() }));

              // Append decoded path to existing path
              path = [...path, ...decodedPath];
              pathsRef.current.set(key, path);

              // Update marker to last position
              const marker = markersRef.current.get(key);
              if (marker) {
                marker.setPosition(decodedPath[decodedPath.length - 1]);
              }

              // Update polyline
              const polyline = polylinesRef.current.get(key);
              if (polyline) {
                polyline.setPath(path);
              }

              // Pan to last position
              mapRef.current?.panTo(decodedPath[decodedPath.length - 1]);
            } else {
              // Fallback: just add the point directly if directions fail
              console.warn("Directions failed, adding point directly");
              path.push(newPos);
              pathsRef.current.set(key, path);

              const marker = markersRef.current.get(key);
              if (marker) {
                marker.setPosition(newPos);
              }

              const polyline = polylinesRef.current.get(key);
              if (polyline) {
                polyline.setPath(path);
              }

              mapRef.current?.panTo(newPos);
            }
          }
        );
      }
    });

    socket.on("disconnect", () => {
      console.warn("❌ Admin disconnected");
    });

    return () => {
      socket.emit("unwatchAgent", { agentId });
      socket.disconnect();
    };
  }, [agentId, mapLoaded]);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Live Agent Tracking {agentId && `(Agent ${agentId})`}
      </h3>
      <div
        ref={mapContainerRef}
        style={{ height: "400px", width: "100%", borderRadius: 8 }}
        className="mb-8"
      />
    </div>
  );
};

export default AdminLiveMap;
