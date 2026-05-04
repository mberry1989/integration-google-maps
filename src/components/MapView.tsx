import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import type { MayoClinicLocation } from '../data/mayoClinicLocations';

type Props = Readonly<{
  location: MayoClinicLocation | null;
  apiKey: string;
  mapId: string;
}>;

// Singleton loader — reused across re-renders so the Maps API is only loaded once.
let sharedLoader: Loader | null = null;

const getLoader = (apiKey: string): Loader => {
  if (!sharedLoader) {
    sharedLoader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['maps', 'marker'],
    });
  }
  return sharedLoader;
};

const US_CENTER = { lat: 39.8283, lng: -98.5795 };

export const MapView = ({ location, apiKey, mapId }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize map once
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const loader = getLoader(apiKey);

      const { Map } = await loader.importLibrary('maps') as google.maps.MapsLibrary;

      if (cancelled || !containerRef.current) return;

      mapRef.current = new Map(containerRef.current, {
        center: US_CENTER,
        zoom: 4,
        mapId,
        streetViewControl: false,
        fullscreenControl: false,
        mapTypeControl: false,
      });

      setIsReady(true);
    };

    init().catch(err => {
      console.error('Google Maps failed to load:', err);
      setLoadError('Failed to load Google Maps. Check that your API key is valid and has the Maps JavaScript API enabled.');
    });

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker and pan when selected location changes
  useEffect(() => {
    if (!isReady || !mapRef.current) return;

    const update = async () => {
      const { AdvancedMarkerElement } = await (window.google.maps.importLibrary('marker')) as google.maps.MarkerLibrary;

      // Remove previous marker
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }

      if (!location) {
        mapRef.current!.panTo(US_CENTER);
        mapRef.current!.setZoom(4);
        return;
      }

      const position = { lat: location.lat, lng: location.lng };
      mapRef.current!.panTo(position);
      mapRef.current!.setZoom(14);

      markerRef.current = new AdvancedMarkerElement({
        map: mapRef.current,
        position,
        title: location.name,
      });
    };

    update().catch(console.error);
  }, [location, isReady]);

  if (loadError) {
    return (
      <div style={styles.error}>
        <strong>Map error:</strong> {loadError}
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div ref={containerRef} style={styles.map} />
      {!isReady && <div style={styles.loading}>Loading map…</div>}
    </div>
  );
};

const styles = {
  wrapper: {
    position: 'relative' as const,
    width: '100%',
    height: '100%',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  loading: {
    position: 'absolute' as const,
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    fontFamily: 'Inter, sans-serif',
    fontSize: '14px',
    color: '#6b7280',
  },
  error: {
    padding: '16px',
    backgroundColor: '#fef2f2',
    color: '#991b1b',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    height: '100%',
    boxSizing: 'border-box' as const,
  },
} as const;
