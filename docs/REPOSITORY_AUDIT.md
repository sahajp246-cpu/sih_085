# Repository audit — FloodTwin

**Repository:** `sahajp246-cpu/sih_085`  
**Audited ref:** `main` at `ce41fe9cf54dbf893ec2a4561fa2d8f5748d7901`  
**Scope:** source-level review of the application entry point, API service, map component, frontend and backend simulation engines, Pydantic models, package configuration and Vercel configuration. This is not a full runtime or hydrological validation.

## Existing architecture

- Frontend: React 19 + Vite 8, JSX, CSS.
- Mapping: MapLibre GL with an Esri World Imagery raster style; optional Google Maps loader; Deck.gl layers for spatial overlays.
- Backend: FastAPI + Pydantic, with a Python scenario engine.
- Runtime fallback: frontend API service falls back to a client-side JavaScript simulation engine when the backend is unavailable.
- Deployment: Vercel multi-service configuration with frontend and backend services and an `/api` rewrite.

## Existing capabilities found in source

- Rainfall scenario selection and a 0–180 minute simulation timeline.
- Drainage node and edge state, utilization, blockage inputs and downstream tracing counts.
- Road flood-depth/risk fields and map overlays.
- What-if blockage comparison.
- Map feature inspection and layer toggles.
- Flood-aware route computation in both JavaScript and Python.
- Alerts and backend health endpoint.
- Google Maps optional integration and MapLibre fallback.

## Verified concerns and risks

### P0 — Data semantics and scientific transparency

1. Both simulation engines labelled their deterministic, formula-based rainfall profile as “Optical-flow extrapolation + ML refinement (DEMO)”. No optical-flow or ML inference pipeline is evidenced in the inspected rainfall implementation.
2. Both engines generated a confidence percentage from a simple time-decay expression. This is not a calibrated forecast-confidence estimate.
3. The rainfall panel presented deterministic threshold heuristics as probabilities `P(>30mm/h)` and `P(>60mm/h)`. These values are not evidenced as statistical probabilities.
4. The scenario selector's displayed peak labels did not match the values in the deterministic scenario curves: moderate 35, heavy 75, extreme 130 mm/h.

**Changes in this branch:** remove the unsupported ML/optical-flow claim, represent forecast confidence as unavailable, replace probability labels with direct threshold-state indicators, and correct scenario peak labels. Legacy probability fields remain in the response model for compatibility but are no longer presented as calibrated probabilities in the UI.

### P0 — Shared mutable backend engine

`backend/main.py` constructs one module-level `ScenarioEngine`. Simulation, what-if and route handlers mutate or read its shared state. Concurrent requests from different browser sessions can therefore observe state from another request or overwrite one another. This needs a deliberate session/state design before claiming multi-user isolation.

### P0 — Frontend/backend split-brain risk

The frontend has a local engine fallback, but `App.jsx` also calls local engine methods directly for what-if and route calculations while simulation steps may be served by the backend. These paths can use different state and produce inconsistent results. Define one execution adapter and ensure all operations use the same active mode and snapshot.

### P1 — Simulation model limitations

- Both engines describe themselves as simplified/demo or SWMM-inspired, not a validated EPA SWMM implementation.
- Surface water depth uses simplified coefficients and assumptions; it should not be presented as a calibrated inundation forecast.
- Road flood polygons in `MapComponent.jsx` are constructed from a simplified buffer between the first and last road coordinates. This is not a validated flood extent and may misrepresent curved/multi-vertex roads.
- Confidence tiers A/B/C are present in synthetic catchment records. Their labels need a documented provenance definition; a tier letter alone is not evidence that a record is official or sensor-verified.
- The catchment records are synthetic demonstration data and must be labelled accordingly.

### P1 — Mapping and deployment

- Google Maps and MapLibre are both supported in source. Verify fallback behavior with no Google API key and with a failed Google script load.
- The Google Maps script loader removes an existing script element when the global API is not yet available. Concurrent loader callers and failed/partial loads should be tested.
- Vercel deployment uses a multi-service configuration. Verify actual production service bindings, backend health, CORS and `/api` rewrite behavior from a deployed preview.
- Map imagery and labels depend on external Esri tile services; test attribution, availability and failure states.

### P1 — Test coverage and reproducibility

The inspected frontend package scripts expose build and lint but no frontend unit-test or end-to-end test command. Add test coverage for scenario determinism, frontend/backend parity, blockage isolation, routing and map fallback before major model changes.

## Recommended implementation sequence

1. Establish a truthful data/provenance vocabulary and remove unsupported model claims.
2. Make backend simulation requests isolated and deterministic; define session semantics for what-if and route operations.
3. Unify frontend/backend simulation access behind one adapter and prevent stale asynchronous responses from overwriting newer state.
4. Add parity tests between JavaScript and Python engines for the same scenarios and blockage inputs.
5. Replace approximate flood polygons with geometry-aware overlays or label the current layer explicitly as a schematic road-risk visualization.
6. Document equations, units, calibration status, assumptions and limits.
7. Verify mobile layouts, map fallback, Vercel preview and runtime performance.

## Audit limitations

- This commit does not claim that the full application was run locally, that a hydrological model was validated, or that the Vercel production deployment was exercised.
- The source-level findings above should be followed by executable tests and a browser-based verification pass.
