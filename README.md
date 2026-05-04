# Mayo Clinic Location Selector

A [Kontent.ai custom element](https://kontent.ai/learn/develop/customize-the-editor/build-your-own-content-editor-features/integrate-your-own-content-editor-features) that lets content editors pick a Mayo Clinic provider location from a searchable list and see it on a Google Map. The selected location is saved on the content item as structured JSON, so other systems (a website, a directory, an export) can use it without re-keying anything.

![What it looks like: a list of locations on the left, a Google Map on the right.](https://via.placeholder.com/800x400?text=Mayo+Clinic+Location+Selector)

---

## What it does

- Shows ~20 Mayo Clinic locations grouped by campus (Rochester, Jacksonville, Arizona, Health System).
- Lets the editor search by name, city, state, or department.
- Renders the selected location on an embedded Google Map.
- Saves the selection back to Kontent.ai as JSON (id, name, address, lat/lng, phone, etc.).
- Honors the field's read-only state in Kontent.ai.

---

## Tech stack

- React 18 + TypeScript
- Vite (dev server + build)
- `@googlemaps/js-api-loader` for the map
- The Kontent.ai Custom Element JS API (loaded from a `<script>` tag)

---

## 1. Prerequisites

You will need:

1. **Node.js 18+** and npm.
2. A **Google Maps JavaScript API key** with the **Maps JavaScript API** enabled.
   See [Get an API key](https://developers.google.com/maps/documentation/javascript/get-api-key).
3. *(Optional)* A **Google Maps Map ID**. Required if you want a custom map style or use Advanced Markers reliably. The default `DEMO_MAP_ID` works for testing.
4. A **Kontent.ai** environment where you can add a Custom element field to a content type (only needed when integrating, not for local dev).

---

## 2. Install

```bash
git clone <this-repo>
cd integration-google-maps
npm install
```

---

## 3. Run it locally (dev mode)

When the app is opened directly in a browser (i.e. **not** embedded in Kontent.ai), it runs in a "dev mode" that mocks the Kontent.ai context so you can build the UI without setting up the integration.

Create a `.env.local` file in the project root:

```bash
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
VITE_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID
```

Then start the dev server:

```bash
npm run dev
```

Vite will print an `https://localhost:5173` URL. Open it in your browser. You'll see the location picker against a mocked content item — pick a location, clear it, search, etc. Nothing is sent to Kontent.ai in this mode.

> The dev server uses HTTPS (via `vite-plugin-basic-ssl`) because Kontent.ai requires custom elements to be served over HTTPS. Your browser will warn about the self-signed cert the first time — accept it.

---

## 4. Build for production

```bash
npm run build
```

The output goes to `dist/`. Host that folder anywhere that serves static files over HTTPS — for example Netlify, Vercel, GitHub Pages, S3 + CloudFront, or your own server. Note the public URL of `index.html`; you'll paste it into Kontent.ai in the next step.

You can preview the production build locally with:

```bash
npm run preview
```

---

## 5. Wire it up in Kontent.ai

1. In your content model, add a **Custom element** to a content type.
2. Set the **Hosted code URL** to the URL of the deployed `index.html` from the previous step.
3. In the **Parameters {JSON}** field, paste:

   ```json
   {
     "googleMapsApiKey": "your-google-maps-api-key",
     "mapId": "DEMO_MAP_ID"
   }
   ```

   | Key | Required | Notes |
   | --- | --- | --- |
   | `googleMapsApiKey` | Yes | Maps JavaScript API key. |
   | `mapId` | No | Custom Google Map ID. Defaults to `DEMO_MAP_ID`. |

4. Save the content type and open any item that uses it. The picker should render in the field.

> **Tip:** restrict your Google Maps API key by HTTP referrer to the domain where you host the built app (and `app.kontent.ai`).

---

## 6. The shape of the saved value

When an editor picks a location, the element stores this JSON string on the field:

```json
{
  "locationId": "roch-main",
  "name": "Mayo Clinic — Rochester Campus",
  "address": "200 First St SW",
  "city": "Rochester",
  "state": "MN",
  "zip": "55905",
  "phone": "507-284-2511",
  "lat": 44.0225,
  "lng": -92.464,
  "campus": "Rochester",
  "formattedAddress": "Mayo Clinic — Rochester Campus, 200 First St SW, Rochester, MN 55905"
}
```

The TypeScript type lives in `src/customElement/value.ts`.

When the field is empty, the value is `null`.

---

## 7. Project layout

```
src/
├── main.tsx                          # React entry point
├── IntegrationApp.tsx                # Top-level UI (header, list, map, banner)
├── components/
│   ├── LocationList.tsx              # Searchable, grouped list on the left
│   └── MapView.tsx                   # Google Map + selected-location marker
├── customElement/
│   ├── CustomElementContext.tsx      # Bridge to Kontent.ai's CustomElement JS API
│   ├── config.ts                     # JSON-parameter schema
│   ├── value.ts                      # Saved-value schema + parser
│   └── types/customElement.d.ts      # Types for the Kontent.ai SDK
└── data/
    └── mayoClinicLocations.ts        # The list of selectable locations
```

---

## 8. Customizing

- **Add or change locations:** edit `src/data/mayoClinicLocations.ts`. Each entry needs `id`, `name`, `address`, `lat`, `lng`, etc. Keep `id`s stable — they're persisted on saved values.
- **Change what gets saved:** update the `Value` type and `isValidValue` in `src/customElement/value.ts`, and the object built in `IntegrationApp.tsx` → `handleSelect`.
- **Style:** styles are defined inline as objects per-component (see the `styles` const at the bottom of each `.tsx`).

---

## 9. Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on `https://localhost:5173`. |
| `npm run build` | Type-check and produce a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run ESLint with zero warnings allowed. |

---

## 10. Troubleshooting

**"Configuration error: Invalid element configuration."**
The JSON parameters in Kontent.ai are missing or malformed. Make sure `googleMapsApiKey` is a non-empty string.

**"Failed to load Google Maps."**
The API key is invalid, restricted to the wrong domain, or the Maps JavaScript API isn't enabled for the key's project.

**The picker shows "Loading…" forever.**
You're probably running the built app *outside* an iframe and `CustomElement.init` never fires. Either run `npm run dev` (which mocks the SDK) or load the page from inside Kontent.ai.

**Browser blocks the dev server cert.**
Accept the self-signed certificate manually the first time, or trust `vite-plugin-basic-ssl`'s root cert in your OS keychain.
