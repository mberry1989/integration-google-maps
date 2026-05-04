import { useState } from 'react';
import { MayoClinicLocation, CAMPUS_LABELS, locationsByGroup } from '../data/mayoClinicLocations';

type Props = Readonly<{
  selectedId: string | null;
  onSelect: (location: MayoClinicLocation) => void;
  isDisabled: boolean;
}>;

export const LocationList = ({ selectedId, onSelect, isDisabled }: Props) => {
  const [search, setSearch] = useState('');

  const query = search.toLowerCase().trim();
  const groups = locationsByGroup().map(group => ({
    ...group,
    locations: group.locations.filter(l =>
      !query ||
      l.name.toLowerCase().includes(query) ||
      l.city.toLowerCase().includes(query) ||
      l.state.toLowerCase().includes(query) ||
      l.department.toLowerCase().includes(query)
    ),
  })).filter(g => g.locations.length > 0);

  return (
    <div style={styles.container}>
      <div style={styles.searchWrapper}>
        <input
          type="text"
          placeholder="Search locations…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          disabled={isDisabled}
          style={styles.searchInput}
          aria-label="Search Mayo Clinic locations"
        />
      </div>

      <div style={styles.listScroll}>
        {groups.length === 0 && (
          <div style={styles.emptyState}>No locations match your search.</div>
        )}

        {groups.map(group => (
          <div key={group.campus}>
            <div style={styles.groupHeader}>
              {CAMPUS_LABELS[group.campus]}
            </div>
            {group.locations.map(location => {
              const isSelected = location.id === selectedId;
              return (
                <button
                  key={location.id}
                  onClick={() => !isDisabled && onSelect(location)}
                  disabled={isDisabled}
                  style={{
                    ...styles.locationItem,
                    ...(isSelected ? styles.locationItemSelected : {}),
                    ...(isDisabled ? styles.locationItemDisabled : {}),
                  }}
                  aria-pressed={isSelected}
                >
                  <div style={styles.locationName}>{location.name.replace('Mayo Clinic — ', '').replace('Mayo Clinic Health System — ', '').replace('Mayo Clinic Hospital — ', '')}</div>
                  <div style={styles.locationMeta}>
                    {location.department} · {location.city}, {location.state}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100%',
    overflow: 'hidden',
    borderRight: '1px solid #e5e7eb',
  },
  searchWrapper: {
    padding: '10px 12px',
    borderBottom: '1px solid #e5e7eb',
    flexShrink: 0,
  },
  searchInput: {
    width: '100%',
    boxSizing: 'border-box' as const,
    padding: '7px 10px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '13px',
    fontFamily: 'Inter, sans-serif',
    outline: 'none',
    backgroundColor: '#fff',
  },
  listScroll: {
    overflowY: 'auto' as const,
    flex: 1,
  },
  groupHeader: {
    padding: '8px 12px 4px',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
    color: '#6b7280',
    backgroundColor: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
    fontFamily: 'Inter, sans-serif',
  },
  locationItem: {
    display: 'block',
    width: '100%',
    padding: '9px 12px',
    textAlign: 'left' as const,
    background: 'none',
    border: 'none',
    borderBottom: '1px solid #f3f4f6',
    cursor: 'pointer',
    transition: 'background-color 0.1s',
  },
  locationItemSelected: {
    backgroundColor: '#fff3ef',
    borderLeft: '3px solid #db3c00',
    paddingLeft: '9px',
  },
  locationItemDisabled: {
    cursor: 'default',
    opacity: 0.6,
  },
  locationName: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#111827',
    fontFamily: 'Inter, sans-serif',
    lineHeight: 1.3,
  },
  locationMeta: {
    fontSize: '11px',
    color: '#6b7280',
    fontFamily: 'Inter, sans-serif',
    marginTop: '2px',
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center' as const,
    color: '#9ca3af',
    fontSize: '13px',
    fontFamily: 'Inter, sans-serif',
  },
} as const;
