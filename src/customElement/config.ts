export type Config = Readonly<{
  googleMapsApiKey: string;
  mapId?: string;
}>;

export const isConfig = (value: Readonly<Record<string, unknown>> | null): value is Config =>
  value !== null &&
  typeof value.googleMapsApiKey === 'string' &&
  value.googleMapsApiKey.length > 0;
