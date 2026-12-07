import React from 'react';
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default icon paths in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Five Distinct Geographic Surveillance Zone Polygons across Ishwarpur City
export const ZONE_POLYGONS = [
  {
    zone_id: 'Zone_A',
    name: 'Zone A: Ururun North Sector',
    label: 'Zone A',
    coords: [
      [17.0560, 74.2510],
      [17.0720, 74.2550],
      [17.0680, 74.2750],
      [17.0530, 74.2710]
    ],
    center: [17.0620, 74.2630],
    defaultRisk: 'HIGH',
    defaultProb: 0.85,
    leadTime: '5.2 Days',
    primaryPathogen: 'Leptospirosis & Dengue',
    color: '#f43f5e', // Rose Red
    fillColor: '#f43f5e',
    description: 'Industrial and drainage basin sector with high rainwater accumulation.'
  },
  {
    zone_id: 'Zone_B',
    name: 'Zone B: Gandhi Chowk Central Surge',
    label: 'Zone B',
    coords: [
      [17.0420, 74.2540],
      [17.0540, 74.2550],
      [17.0515, 74.2730],
      [17.0395, 74.2710]
    ],
    center: [17.0470, 74.2635],
    defaultRisk: 'CRITICAL',
    defaultProb: 0.92,
    leadTime: '5.8 Days',
    primaryPathogen: 'Dengue NS1 Antigen & Sepsis',
    color: '#e11d48', // Crimson Red
    fillColor: '#e11d48',
    description: 'Dense commercial market hub with critical vector surge and emergency admissions.'
  },
  {
    zone_id: 'Zone_C',
    name: 'Zone C: East Bahe Road Corridor',
    label: 'Zone C',
    coords: [
      [17.0320, 74.2710],
      [17.0480, 74.2735],
      [17.0450, 74.2940],
      [17.0270, 74.2890]
    ],
    center: [17.0380, 74.2820],
    defaultRisk: 'MODERATE',
    defaultProb: 0.45,
    leadTime: '4.1 Days',
    primaryPathogen: 'Salmonella Gastroenteritis',
    color: '#f59e0b', // Amber
    fillColor: '#f59e0b',
    description: 'Riverfront water distribution corridor with elevated gastrointestinal complaints.'
  },
  {
    zone_id: 'Zone_D',
    name: 'Zone D: South Peth Road Transit',
    label: 'Zone D',
    coords: [
      [17.0210, 74.2470],
      [17.0380, 74.2510],
      [17.0360, 74.2700],
      [17.0170, 74.2630]
    ],
    center: [17.0280, 74.2580],
    defaultRisk: 'LOW',
    defaultProb: 0.12,
    leadTime: '3.5 Days',
    primaryPathogen: 'Seasonal Viral Baseline',
    color: '#10b981', // Emerald
    fillColor: '#10b981',
    description: 'Transit and bus terminus sector with moderate syndromic activity.'
  },
  {
    zone_id: 'Zone_E',
    name: 'Zone E: West Rural Baseline',
    label: 'Zone E',
    coords: [
      [17.0350, 74.2310],
      [17.0580, 74.2340],
      [17.0540, 74.2510],
      [17.0310, 74.2470]
    ],
    center: [17.0440, 74.2410],
    defaultRisk: 'LOW',
    defaultProb: 0.08,
    leadTime: '2.0 Days',
    primaryPathogen: 'Baseline Health Checkups',
    color: '#10b981', // Emerald
    fillColor: '#10b981',
    description: 'Low-density agricultural zone operating within expected baseline thresholds.'
  }
];

const MapComponent = ({ filters, onSelectWard, selectedWard, predictions }) => {
  // Merge live predictions with polygon zone definitions
  const mergedZones = ZONE_POLYGONS.map(z => {
    const pred = predictions?.find(p => p.zone_id === z.zone_id);
    const prob = pred ? pred.outbreak_probability : z.defaultProb;
    const risk = pred ? pred.risk_category : z.defaultRisk;
    
    let color = '#10b981';
    if (prob > 0.5 || risk === 'CRITICAL' || risk === 'HIGH') {
      color = prob > 0.9 ? '#e11d48' : '#f43f5e';
    } else if (prob > 0.2 || risk === 'MODERATE') {
      color = '#f59e0b';
    }

    return {
      ...z,
      risk,
      prob,
      color,
      fillColor: color,
      observables: pred?.observables
    };
  });

  return (
    <MapContainer 
      center={[17.0460, 74.2620]} 
      zoom={13} 
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      zoomControl={false}
    >
      {/* Basemap Layer - Clean Standard OpenStreetMap */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* RENDER THE FIVE ZONE POLYGONS */}
      {mergedZones.map((zone) => {
        const isSelected = selectedWard?.zone_id === zone.zone_id;
        
        return (
          <React.Fragment key={zone.zone_id}>
            <Polygon
              positions={zone.coords}
              pathOptions={{
                color: isSelected ? '#0f172a' : zone.color,
                fillColor: zone.fillColor,
                fillOpacity: isSelected ? 0.60 : 0.36,
                weight: isSelected ? 4 : 2.8,
                dashArray: isSelected ? null : '4, 4'
              }}
              eventHandlers={{
                click: () => {
                  if (onSelectWard) onSelectWard(zone);
                }
              }}
            >
              <Tooltip sticky direction="top" opacity={0.95}>
                <div style={{ fontFamily: 'sans-serif', padding: '2px 4px' }}>
                  <strong style={{ fontSize: '13px', color: '#0f172a', display: 'block' }}>{zone.name}</strong>
                  <span style={{ fontSize: '11px', color: zone.color, fontWeight: 'bold' }}>
                    Risk: {zone.risk} ({Math.round(zone.prob * 100)}% Outbreak Probability)
                  </span>
                </div>
              </Tooltip>

              <Popup>
                <div style={{ fontFamily: 'sans-serif', minWidth: '240px', padding: '4px' }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>
                    {zone.name}
                  </h4>
                  <div style={{ display: 'inline-block', backgroundColor: `${zone.color}20`, color: zone.color, border: `1px solid ${zone.color}60`, padding: '2px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: '800', marginBottom: '8px' }}>
                    Risk Tier: {zone.risk} • Outbreak Prob: {Math.round(zone.prob * 100)}%
                  </div>
                  <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>
                    {zone.description}
                  </p>
                </div>
              </Popup>
            </Polygon>

            {/* Pulsing Centroid Marker with Zone Label */}
            <CircleMarker
              center={zone.center}
              radius={isSelected ? 18 : 14}
              pathOptions={{
                color: '#ffffff',
                fillColor: zone.color,
                fillOpacity: 0.95,
                weight: 2.5
              }}
              eventHandlers={{
                click: () => {
                  if (onSelectWard) onSelectWard(zone);
                }
              }}
            >
              <Tooltip permanent direction="center" className="zone-label-tooltip">
                <span style={{ fontWeight: '900', fontSize: '11px', color: '#ffffff', textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
                  {zone.label.replace('Zone ', '')}
                </span>
              </Tooltip>
            </CircleMarker>
          </React.Fragment>
        );
      })}
    </MapContainer>
  );
};

export default MapComponent;
