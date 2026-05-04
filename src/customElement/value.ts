export type Value = Readonly<{
  locationId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  lat: number;
  lng: number;
  campus: string;
  formattedAddress: string;
}>;

export const parseValue = (input: string | null): Value | null | 'invalidValue' => {
  if (input === null) {
    return null;
  }
  try {
    const parsed = JSON.parse(input);
    return isValidValue(parsed) ? parsed : 'invalidValue';
  } catch {
    return 'invalidValue';
  }
};

const isValidValue = (obj: Readonly<Record<string, unknown>>): obj is Value =>
  typeof obj.locationId === 'string' &&
  typeof obj.name === 'string' &&
  typeof obj.lat === 'number' &&
  typeof obj.lng === 'number' &&
  typeof obj.formattedAddress === 'string';
