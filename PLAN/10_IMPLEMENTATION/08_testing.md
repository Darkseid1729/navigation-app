# Testing Strategy

> **Document:** `10_IMPLEMENTATION/08_testing.md`  
> **Purpose:** Document how to test a location-aware web application.

---

## 1. Unit Testing

Because we extracted the API calls and complex logic into `services/` and `utils/`, unit testing is straightforward. We use **Vitest** (standard for Vite applications).

### What to Unit Test:
- **`utils/geometry.ts`**: Verify the Haversine formula against known distances (e.g., Distance from NY to LA should be roughly 3,940 km).
- **`utils/instructions.ts`**: Provide mock OSRM maneuver objects and ensure the correct English string is returned.
- **`services/routingService.ts`**: Provide a mock OSRM JSON response and ensure it flattens into the expected `RouteInfo` type.

## 2. Component Testing (Hooks)

Testing React components that use MapLibre or Geolocation is notoriously difficult because those APIs do not exist in Node.js (JSDOM).

Instead of testing the UI components, we test the custom hooks using `@testing-library/react-hooks`.

### Mocking `navigator.geolocation`
Before the tests run, you must mock the global navigator object:

```typescript
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
  watchPosition: vi.fn(),
  clearWatch: vi.fn()
};

Object.defineProperty(global.navigator, 'geolocation', {
  value: mockGeolocation
});
```

## 3. End-to-End (E2E) Testing

For E2E testing, **Playwright** is recommended over Cypress because Playwright natively supports mocking browser permissions and geolocation.

### Playwright Configuration
```typescript
import { test, expect } from '@playwright/test';

test('Calculates a route', async ({ page, context }) => {
  // Grant location permissions automatically
  await context.grantPermissions(['geolocation']);
  
  // Set the fake device location to London
  await context.setGeolocation({ latitude: 51.5072, longitude: -0.1276 });

  await page.goto('/');

  // Wait for the map to load
  await page.waitForSelector('.maplibregl-canvas');

  // Search for a destination
  await page.fill('input[type="text"]', 'Eiffel Tower');
  await page.click('text="Eiffel Tower, Paris"');

  // Verify the route panel appears
  await expect(page.locator('text="Start Navigation"')).toBeVisible();
});
```

---

**Previous:** [Checklists](./07_checklists.md) | **Next:** [Debugging Tools](./09_debugging.md)
