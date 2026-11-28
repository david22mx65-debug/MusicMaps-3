import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Coordinates, Zone } from '../types';
import { MAX_ZOOM } from '../constants';

// Fix Leaflet Default Icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Detect drag to disable auto-centering
const MapEvents = ({ 
  onClick, 
  onDragStart 
}: { 
  onClick: (coords: Coordinates) => void;
  onDragStart: () => void;
}) => {
  useMapEvents({
    click(e) {
      onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    dragstart() {
      onDragStart();
    }
  });
  return null;
};

// Component to handle recentering conditionally
const MapRecenter = ({ center, shouldRecenter }: { center: Coordinates, shouldRecenter: boolean }) => {
  const map = useMap();
  
  // Use a ref to prevent animation build-up
  const previousCenter = useRef<Coordinates>(center);

  useEffect(() => {
    if (shouldRecenter) {
        // Only fly to if significantly different to avoid jitter
        const dist = Math.abs(center.lat - previousCenter.current.lat) + Math.abs(center.lng - previousCenter.current.lng);
        if (dist > 0.0001) { // small threshold
            map.flyTo([center.lat, center.lng], map.getZoom(), { duration: 1 });
        } else {
             map.setView([center.lat, center.lng]);
        }
        previousCenter.current = center;
    }
  }, [center, map, shouldRecenter]);
  return null;
};

interface MapWrapperProps {
  userLocation: Coordinates;
  zones: Zone[];
  onMapClick: (coords: Coordinates) => void;
  isAutoCenterEnabled: boolean;
  onManualDrag: () => void;
}

const MapWrapper: React.FC<MapWrapperProps> = ({ 
  userLocation, 
  zones, 
  onMapClick, 
  isAutoCenterEnabled,
  onManualDrag
}) => {
  
  const userIcon = new L.DivIcon({
    className: 'bg-transparent',
    html: `<div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse ring-4 ring-blue-500/30"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={[userLocation.lat, userLocation.lng]} 
        zoom={16}
        maxZoom={MAX_ZOOM} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={MAX_ZOOM}
          maxNativeZoom={19}
        />
        
        <MapEvents onClick={onMapClick} onDragStart={onManualDrag} />
        <MapRecenter center={userLocation} shouldRecenter={isAutoCenterEnabled} />

        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>Estás aquí</Popup>
        </Marker>

        {zones.map((zone) => (
          <React.Fragment key={zone.id}>
            <Circle 
              center={[zone.center.lat, zone.center.lng]}
              radius={zone.radius}
              pathOptions={{ 
                color: '#6366f1', 
                fillColor: '#818cf8', 
                fillOpacity: 0.2,
                weight: 2
              }}
            />
            <Marker position={[zone.center.lat, zone.center.lng]}>
              <Popup>
                <div className="text-center">
                    <strong className="block text-lg">{zone.name}</strong>
                    <div className="text-xs text-gray-500 mt-1">
                        {zone.music ? '✅ Música ambiente activada' : '❌ Sin música'}
                    </div>
                </div>
              </Popup>
            </Marker>
          </React.Fragment>
        ))}

      </MapContainer>
      
      {/* Decorative overlay for "No Internet" hint */}
      <div className="absolute bottom-6 left-6 z-[400] bg-white/90 backdrop-blur text-black text-[10px] px-2 py-1 rounded shadow pointer-events-none opacity-60">
        Map tiles require internet. Logic works offline.
      </div>
    </div>
  );
};

export default MapWrapper;