import React, { useContext, useEffect, useLayoutEffect, useMemo } from 'react';
import { ReactNode, useState } from 'react';
import { Config, isConfig } from './config';
import { Value, parseValue } from './value';

/* eslint-disable react-refresh/only-export-components */
export const useConfig = () => useContext(Context).config;
export const useValue = () => [useContext(Context).value, useContext(Context).setValue] as const;
export const useIsDisabled = () => useContext(Context).isDisabled;
export const useEnvironmentId = () => useContext(Context).environmentId;
export const useItemInfo = () => useContext(Context).item;
export const useVariantInfo = () => useContext(Context).variant;
/* eslint-enable react-refresh/only-export-components */

type CustomElementContextShape = Readonly<{
  config: Config;
  value: Value | null;
  setValue: (newValue: Value | null) => void;
  isDisabled: boolean;
  environmentId: string;
  item: ItemInfo;
  variant: Readonly<{ id: string; codename: string }>;
}>;

type ItemInfo = Readonly<{ id: string }> & ItemChangedDetails;

type CustomElementContextProps = Readonly<{
  height?: number | 'default' | 'dynamic';
  children: ReactNode;
}>;

const specialMissingValue = Symbol('missing');

// When opened directly in a browser (not embedded in Kontent.ai), CustomElement.init
// never fires. We detect this and fall back to a dev-mode bootstrap so the UI is usable
// for local development. The Google Maps API key is read from the VITE_GOOGLE_MAPS_API_KEY
// env variable in that case.
const isInsideKontentIframe = (): boolean =>
  window.self !== window.top && typeof CustomElement !== 'undefined';

const getDevConfig = (): Config => ({
  googleMapsApiKey: import.meta.env['VITE_GOOGLE_MAPS_API_KEY'] ?? '',
  mapId: import.meta.env['VITE_GOOGLE_MAPS_MAP_ID'] as string | undefined,
});

export const CustomElementContext = (props: CustomElementContextProps) => {
  const [isDisabled, setIsDisabled] = useState(false);
  const [value, setValue] = useState<Value | null | typeof specialMissingValue>(specialMissingValue);
  const [config, setConfig] = useState<Config | typeof specialMissingValue>(specialMissingValue);
  const [error, setError] = useState<string | null>(null);
  const [environmentId, setEnvironmentId] = useState<string | null>(null);
  const [item, setItem] = useState<ItemInfo | null>(null);
  const [variant, setVariant] = useState<Readonly<{ id: string; codename: string }> | null>(null);

  const context = useMemo(() => {
    if (config === specialMissingValue || value === specialMissingValue || !environmentId || !item || !variant) {
      return null;
    }
    return {
      config,
      value,
      setValue: (newValue: Value | null) => {
        const serialized = newValue === null ? null : JSON.stringify(newValue);
        // Only call the real API when embedded in Kontent.ai
        if (isInsideKontentIframe()) {
          CustomElement.setValue(serialized);
        }
        setValue(newValue);
      },
      isDisabled,
      environmentId,
      item,
      variant,
    };
  }, [config, value, isDisabled, environmentId, item, variant]);

  useEffect(() => {
    if (!isInsideKontentIframe()) {
      // Dev mode: initialize immediately with local defaults
      const devConfig = getDevConfig();
      setConfig(devConfig);
      setValue(null);
      setIsDisabled(false);
      setEnvironmentId('dev');
      setItem({ id: 'dev', codename: 'dev', name: 'Dev Item', collection: { id: 'dev' } });
      setVariant({ id: 'dev', codename: 'default' });
      return;
    }

    CustomElement.init((element, context) => {
      if (!isConfig(element.config)) {
        setError('Invalid element configuration. Make sure "googleMapsApiKey" is set in the element\'s JSON parameters.');
        return;
      }
      const parsedValue = parseValue(element.value);
      if (parsedValue === 'invalidValue') {
        console.warn(`Custom element received invalid value "${element.value}". Treating as empty.`);
      }
      setValue(parsedValue === 'invalidValue' ? null : parsedValue);
      setConfig(element.config);
      setIsDisabled(element.disabled);
      setEnvironmentId(context.projectId);
      setItem(context.item);
      setVariant(context.variant);
    });
  }, []);

  useEffect(() => {
    if (!isInsideKontentIframe()) return;
    CustomElement.observeItemChanges(i => setItem(prev => prev && { ...prev, ...i }));
  }, []);

  useEffect(() => {
    if (!isInsideKontentIframe()) return;
    CustomElement.onDisabledChanged(setIsDisabled);
  }, []);

  useDynamicHeight(props.height === 'dynamic', value);

  useEffect(() => {
    if (!isInsideKontentIframe()) return;
    if (typeof props.height === 'number') {
      CustomElement.setHeight(props.height);
    }
  }, [props.height]);

  if (error) {
    return (
      <div style={{ padding: '16px', color: '#db0000', fontFamily: 'Inter, sans-serif' }}>
        <strong>Configuration error:</strong> {error}
      </div>
    );
  }

  if (!context) {
    return (
      <div style={{ padding: '16px', fontFamily: 'Inter, sans-serif', color: '#6b7280' }}>
        Loading…
      </div>
    );
  }

  return <Context.Provider value={context}>{props.children}</Context.Provider>;
};

const Context = React.createContext<CustomElementContextShape>({
  value: null,
  variant: { id: '', codename: '' },
  item: { id: '', codename: '', name: '', collection: { id: '' } },
  environmentId: '',
  config: { googleMapsApiKey: '' },
  isDisabled: true,
  setValue: () => {},
});

const useDynamicHeight = (isEnabled: boolean, value: unknown) => {
  useLayoutEffect(() => {
    if (!isEnabled || !isInsideKontentIframe()) return;
    const newSize = Math.max(document.documentElement.offsetHeight, 100);
    CustomElement.setHeight(Math.ceil(newSize));
  }, [value, isEnabled]);
};
