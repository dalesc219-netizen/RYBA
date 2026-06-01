# Architectural & State Sync Report

**Generated for: Architect AI Agent**
**Project:** Внедорожник (Rybinsk Reservoir Fishing & Navigation Map)
**Last Updated:** понедельник, 1 июня 2026 г.

## 1. Project Overview & Tech Stack
The project is a mobile-first Progressive Web Application (PWA) designed for fishermen and navigators on the Rybinsk reservoir.
*   **Core Frameworks:** React 19, TypeScript, Vite
*   **State Management:** Zustand (`src/core/store.ts`)
*   **Routing:** React Router DOM v7
*   **Styling:** Tailwind CSS v4, `lucide-react` for icons
*   **Maps & GIS:** Leaflet 1.9.4, `react-leaflet` v5
*   **APIs:** Open-Meteo API (weather data)
*   **Database/Storage:** `localStorage` (custom points), Dexie/localForage (catches/diary module)

## 2. Directory Structure & Modular Design
The project adheres to a modular, feature-based architecture:
*   `src/modules/`: Contains the main application views (`Dashboard`, `Map`, `Diary`). Each module represents a primary route.
*   `src/components/`: Reusable UI elements (`NavigationBar.tsx`, `WeatherWidget.tsx`, `MainMap.tsx`, `RouteInfo.tsx`).
*   `src/core/`: Core business logic and state (`store.ts`, `ForecastEngine.ts`).
*   `src/hooks/`: Custom React hooks (`useWeather.ts`, `useParserReports.ts`).
*   `src/utils/`: Pure utility functions (`geo.ts`, `tps.ts`, `storage.ts`).
*   `src/data/`: Static geo-data, historical points, riverbeds, and Ground Control Points (GCPs).

## 3. Core Features & Implementations (Current State)

### 3.1. Interactive Map & GIS (`src/modules/Map/MapScreen.tsx` & `src/components/MainMap.tsx`)
*   **Engine:** `react-leaflet` with `MapContainer`, `TileLayer`, `Marker`, `Polyline`, `Polygon`.
*   **Layer Controls:** Supports switching between Satellite (Esri), Dark (CartoDB), and Schema (OSM). Overlays include riverbeds, historical locations, Darwin reserve zones, and user custom points.
*   **Navigation:** Uses Haversine formula (`src/utils/geo.ts`) to calculate distance to targets and filter nearest points. Draws routing lines and tracks user GPS coordinates.
*   **Advanced Raster Warping (`WarpedImageOverlay.tsx`):** Implements Thin Plate Spline (TPS) transformation (`src/utils/tps.ts`) to project non-georeferenced historical rasters and depth maps onto Leaflet bounds using Ground Control Points (GCPs) in real-time via Canvas pixel manipulation.
*   **Inspector Mode:** Allows drag-and-drop editing of point coordinates with automatic offset calculations for entire categories and JSON export functionality.

### 3.2. Weather & Analytics Engine (`src/hooks/useWeather.ts` & `src/core/ForecastEngine.ts`)
*   **Weather Fetching:** Integrates with `api.open-meteo.com`. Normalizes metrics (pressure to mmHg, wind speed to m/s).
*   **ForecastEngine:** Calculates a sophisticated "Bite Index" (Индекс клёва) per species (Zander/Perch). Analyzes pressure deltas (12h), wind speed/direction, and social radar multipliers to yield a score out of 100%. Handles safety warnings (e.g., Storms).
*   **UI Integration:** Floating `WeatherWidget` on the map screen with visual progress bars and dynamic status text.

### 3.3. State Management & Storage
*   **Global State (Zustand):** Tracks `activeModule`, `userLocation`, and `isOnline` status.
*   **Local Storage:** User-created waypoints (custom points) are saved in `localStorage`.
*   **Diary/Catch Storage:** Prepared architecture for IndexedDB using Dexie/localForage (in `src/core/database/localCatchStorage.ts`).

## 4. Recent Development Context (from `agent_report_*.md`)
Previous tasks have successfully completed:
1.  **Filtering & Categories:** Built the scrollable top filtering panel and defined Point categories (`church`, `pit`, `island`, etc.).
2.  **Leaflet Integration:** Replaced custom list views with the full-screen `react-leaflet` map.
3.  **Layers Control:** Configured base maps and toggleable overlays.
4.  **Navigation & Waypoints:** Implemented point-to-point routing, distance calculations, and the yellow "Save Point" UI.
5.  **Weather Engine:** Deployed the Open-Meteo hook and Bite Index logic.

## 5. Next Steps / Architect's Focus
*   The system is highly stable and modular. 
*   Current focus for the architect should be reviewing the efficiency of the `WarpedImageOverlay` (Canvas rendering might be heavy on lower-end devices) and finalizing the `Diary`/`Dashboard` modules which have basic scaffolding but rely on upcoming database integration (`Dexie`).
*   Firebase dependencies are in `package.json` but seem underutilized; potential architectural shift towards cloud syncing of points/diary entries.