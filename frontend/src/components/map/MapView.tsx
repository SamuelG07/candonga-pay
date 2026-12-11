import type { ReactNode } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../../context/ThemeContext';

const LIGHT = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const DARK = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

type Props = {
  center: [number, number];
  zoom?: number;
  height?: string;
  children?: ReactNode;
};

export default function MapView({ center, zoom = 12, height = '320px', children }: Props) {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  return (
    <div className="rounded-xl overflow-hidden relative" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={false}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap &copy; CARTO'
          url={dark ? DARK : LIGHT}
        />
        {children}
      </MapContainer>
    </div>
  );
}
