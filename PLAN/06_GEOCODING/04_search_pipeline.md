# Search Pipeline Implementation

> **Document:** `06_GEOCODING/04_search_pipeline.md`  
> **Purpose:** Outline the exact sequence of events and code structure required to build a responsive, rate-limited search bar.

---

## 1. The Challenge

A map search bar is fundamentally different from a standard database search bar because it relies on a strict external API.
If you tie a standard `onChange` event directly to a `fetch()` call, the user typing "New York" will generate 8 API calls in 1 second. Nominatim will instantly block your IP address for violating their 1 req/sec policy.

We must build a pipeline that guarantees network compliance while feeling responsive to the user.

## 2. The Pipeline Stages

### Stage 1: The Input Component
The React `<input>` maintains its own rapid local state. It does not trigger API calls.

```typescript
const [inputValue, setInputValue] = useState("");

// Typing feels instantaneous
<input 
  value={inputValue} 
  onChange={(e) => setInputValue(e.target.value)} 
/>
```

### Stage 2: The Debounce Hook
We use a custom hook to delay the execution of the search.

```typescript
// hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer); // If user types again before delay finishes, cancel timer
    };
  }, [value, delay]);

  return debouncedValue;
}
```

### Stage 3: The Search Hook (Trigger)
The search API is only triggered when the *debounced* value changes.

```typescript
// hooks/useSearch.ts
const debouncedQuery = useDebounce(inputValue, 500); // Wait 500ms after last keystroke

useEffect(() => {
  if (debouncedQuery.length < 3) {
    setResults([]); // Don't search for "A" or "Ne"
    return;
  }
  
  setIsLoading(true);
  geocodingService.searchPlaces(debouncedQuery)
    .then(setResults)
    .finally(() => setIsLoading(false));
    
}, [debouncedQuery]);
```

### Stage 4: Backend Rate Limiter (The Failsafe)
Even with debouncing, a user might quickly type, pause for 500ms, delete a letter, and pause again, triggering two requests in quick succession.

The Express backend must have a hard throttle.

```typescript
// backend/services/nominatimService.ts
import RateLimiter from 'async-sema/rate-limit';

// Strictly enforce 1 request per second
const limit = RateLimiter(1, { timeUnit: 1000 });

export async function proxyGeocode(req, res) {
  await limit(); // Execution pauses here if limit exceeded
  
  const response = await fetch(`https://nominatim...`);
  res.json(await response.json());
}
```

## 3. Handling Race Conditions

Because network latency varies, Request A might take 2 seconds, while Request B (fired later) takes 0.5 seconds. If Request A arrives *after* Request B, the UI will display the results for the older query.

### The AbortController Pattern
To fix this, the `geocodingService` must cancel any pending requests when a new one is fired.

```typescript
let currentAbortController: AbortController | null = null;

export async function searchPlaces(query: string): Promise<GeocodedPlace[]> {
  // Cancel previous request if it's still running
  if (currentAbortController) {
    currentAbortController.abort();
  }
  
  currentAbortController = new AbortController();
  
  try {
    const res = await fetch(`/api/geocode?q=${query}`, {
      signal: currentAbortController.signal
    });
    return res.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      return []; // Ignored, a new request is taking over
    }
    throw error;
  }
}
```

---

**Previous:** [Reverse Geocoding](./03_reverse_geocoding.md) | **Next:** [Frontend Architecture](../07_FRONTEND/01_react_architecture.md)
