import { Marker, Polyline, Popup } from 'react-leaflet';
import { divIcon } from 'leaflet';
import { useEffect } from 'react';
import { MapPin, Navigation, AlertCircle } from 'lucide-react';
import MapView from './MapView';

const startIcon = divIcon({
  html: `<div style="width:22px;height:22px;border-radius:50%;background:#10b981;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
  className: '',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const endIcon = divIcon({
  html: `<div style="width:22px;height:22px;border-radius:50%;background:#e11d48;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
  className: '',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const vehicleIcon = divIcon({
  html: `<div style="position:relative;width:26px;height:26px;">
    <div class="pulse-ring" style="position:absolute;inset:0;border-radius:50%;background:#e11d48;"></div>
    <div style="position:absolute;top:7px;left:7px;width:12px;height:12px;border-radius:50%;background:#e11d48;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
  </div>`,
  className: '',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

type Vehicle = {
  tripId: string;
  plate: string;
  collector: string;
  progress: number;
  lat: number;
  lng: number;
  etaMinutes: number;
};

type Props = {
  route: {
    name: string;
    originLat: number | null;
    originLng: number | null;
    destinationLat: number | null;
    destinationLng: number | null;
  };
  vehicles?: Vehicle[];
  height?: string;
  showOverlay?: boolean;
};

export default function RouteMap({ route, vehicles = [], height = '320px', showOverlay = true }: Props) {

  // GUARD: coords válidas?
  const hasCoords =
    typeof route?.originLat === 'number' &&
    typeof route?.originLng === 'number' &&
    typeof route?.destinationLat === 'number' &&
    typeof route?.destinationLng === 'number' &&
    !isNaN(route.originLat) &&
    !isNaN(route.destinationLat);

  if (!hasCoords) {
    return (
      <div
        className="rounded-xl flex flex-col items-center justify-center bg-slate-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800"
        style={{ height }}
      >
        <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold heading">Mapa indisponível</p>
        <p className="text-xs subheading mt-1 text-center max-w-xs px-4">
          A rota "{route?.name ?? '—'}" não tem coordenadas definidas.
        </p>
        <p className="text-[10px] subheading mt-2 font-mono">
          Admin → Gestão → Rotas → editar
        </p>
      </div>
    );
  }

  // TypeScript já sabe que são non-null após o guard `hasCoords`
  const originLat = route.originLat!;
  const originLng = route.originLng!;
  const destinationLat = route.destinationLat!;
  const destinationLng = route.destinationLng!;
  const center: [number, number] = [
    (originLat + destinationLat) / 2,
    (originLng + destinationLng) / 2,
  ];

  const activeVehicle = vehicles[0];

  return (
    <div className="relative">
      <MapView center={center} height={height} zoom={12}>
        <Polyline
          positions={[
            [route.originLat!, route.originLng!],
            [route.destinationLat!, route.destinationLng!],
          ]}
          pathOptions={{
            color: '#e11d48',
            weight: 5,
            opacity: 0.85,
            dashArray: '10 8',
            lineCap: 'round',
          }}
        />

        <Marker position={[route.originLat!, route.originLng!]} icon={startIcon}>
          <Popup>
            <div className="text-xs">
              <strong>Origem</strong>
              <br />
              {route.name.split('–')[0]}
            </div>
          </Popup>
        </Marker>

        <Marker position={[route.destinationLat!, route.destinationLng!]} icon={endIcon}>
          <Popup>
            <div className="text-xs">
              <strong>Destino</strong>
              <br />
              {route.name.split('–')[1]}
            </div>
          </Popup>
        </Marker>

        {vehicles
          .filter((v) => typeof v.lat === 'number' && typeof v.lng === 'number' && !isNaN(v.lat) && !isNaN(v.lng))
          .map((v) => (
            <Marker key={v.tripId} position={[v.lat, v.lng]} icon={vehicleIcon}>
              <Popup>
                <div className="text-xs space-y-0.5">
                  <strong>{v.plate}</strong>
                  <br />
                  Cobrador: {v.collector}
                  <br />
                  Progresso: {Math.round(v.progress * 100)}%
                  <br />
                  <span className="text-emerald-600">ETA: ~{v.etaMinutes} min</span>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapView>

      {showOverlay && (
        <div className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-xs pointer-events-none">
          <div className="bg-white/95 dark:bg-wine-950/95 backdrop-blur rounded-xl shadow-lg border border-slate-200 dark:border-wine-800 px-3 py-2.5 pointer-events-auto">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center shrink-0">
                <Navigation className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold heading truncate">{route.name}</p>
                <p className="text-[10px] subheading">
                  {vehicles.length === 0
                    ? 'Sem veículos em circulação'
                    : `${vehicles.length} veículo${vehicles.length > 1 ? 's' : ''} em circulação`}
                </p>
              </div>
              {vehicles.length > 0 && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />}
            </div>

            {activeVehicle && (
              <div className="mt-2 pt-2 border-t border-slate-200 dark:border-wine-800">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="subheading inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {activeVehicle.plate}
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    ~{activeVehicle.etaMinutes} min
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-wine-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-crimson-500 to-coral-500 transition-all duration-1000"
                    style={{ width: `${activeVehicle.progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
