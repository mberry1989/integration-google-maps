import { useConfig, useIsDisabled, useValue } from './customElement/CustomElementContext';
import { Value } from './customElement/value';
import { MAYO_CLINIC_LOCATIONS, MayoClinicLocation } from './data/mayoClinicLocations';
import { LocationList } from './components/LocationList';
import { MapView } from './components/MapView';

export const IntegrationApp = () => {
  const config = useConfig();
  const isDisabled = useIsDisabled();
  const [value, setValue] = useValue();

  const selectedLocation = value
    ? (MAYO_CLINIC_LOCATIONS.find(l => l.id === value.locationId) ?? null)
    : null;

  const handleSelect = (location: MayoClinicLocation) => {
    const newValue: Value = {
      locationId: location.id,
      name: location.name,
      address: location.address,
      city: location.city,
      state: location.state,
      zip: location.zip,
      phone: location.phone,
      lat: location.lat,
      lng: location.lng,
      campus: location.campus,
      formattedAddress: `${location.name}, ${location.address}, ${location.city}, ${location.state} ${location.zip}`,
    };
    setValue(newValue);
  };

  const handleClear = () => setValue(null);

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <span style={styles.headerTitle}>Mayo Clinic Provider Location</span>
        {value && !isDisabled && (
          <button onClick={handleClear} style={styles.clearBtn} aria-label="Clear selection">
            Clear
          </button>
        )}
      </div>

      {value && (
        <div style={styles.selectionBanner}>
          <span style={styles.selectionIcon}>📍</span>
          <div>
            <div style={styles.selectionName}>{value.name}</div>
            <div style={styles.selectionAddress}>{value.address}, {value.city}, {value.state} {value.zip}</div>
          </div>
        </div>
      )}

      <div style={styles.body}>
        <div style={styles.sidebar}>
          <LocationList
            selectedId={value?.locationId ?? null}
            onSelect={handleSelect}
            isDisabled={isDisabled}
          />
        </div>
        <div style={styles.mapArea}>
          <MapView
            location={selectedLocation}
            apiKey={config.googleMapsApiKey}
            mapId={config.mapId ?? 'DEMO_MAP_ID'}
          />
        </div>
      </div>
    </div>
  );
};

IntegrationApp.displayName = 'IntegrationApp';

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: '560px',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    overflow: 'hidden',
    fontFamily: 'Inter, sans-serif',
    backgroundColor: '#fff',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#111827',
    letterSpacing: '0.01em',
  },
  clearBtn: {
    padding: '3px 10px',
    fontSize: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    backgroundColor: '#fff',
    color: '#374151',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
  },
  selectionBanner: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    padding: '8px 14px',
    backgroundColor: '#fff7ed',
    borderBottom: '1px solid #fed7aa',
    flexShrink: 0,
  },
  selectionIcon: {
    fontSize: '14px',
    lineHeight: 1.5,
  },
  selectionName: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#9a3412',
  },
  selectionAddress: {
    fontSize: '11px',
    color: '#c2410c',
    marginTop: '1px',
  },
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  sidebar: {
    width: '290px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    overflow: 'hidden',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
  },
} as const;
