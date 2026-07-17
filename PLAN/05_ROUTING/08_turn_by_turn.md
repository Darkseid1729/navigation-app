# Turn-by-Turn Instruction Parsing

> **Document:** `05_ROUTING/08_turn_by_turn.md`  
> **Purpose:** Document how the raw JSON step data from OSRM is converted into natural language instructions for the user.

---

## 1. The Raw Data

When OSRM calculates a route with `steps=true`, it breaks the journey into discrete steps. The transition between one step and the next is governed by a `maneuver`.

```json
"maneuver": {
  "type": "turn",
  "modifier": "right",
  "location": [-0.1419, 51.5014]
},
"name": "Buckingham Gate"
```

The OSRM engine *does not* return the string "Turn right onto Buckingham Gate". It expects the frontend application to generate localized string descriptions based on the `type`, `modifier`, and `name`.

---

## 2. Generating Natural Language

The `utils/instructions.ts` file contains a mapping function to convert these properties.

### 2.1 The Rules Engine

```typescript
export function buildInstruction(step: OSRMStep): string {
  const maneuver = step.maneuver;
  const name = step.name ? `onto ${step.name}` : '';
  
  // Basic translation map
  const typeMap: Record<string, string> = {
    'turn': 'Turn',
    'new name': 'Continue',
    'depart': 'Head',
    'arrive': 'Arrive at destination',
    'merge': 'Merge',
    'on ramp': 'Take the ramp',
    'off ramp': 'Take the exit',
    'fork': 'Keep',
    'end of road': 'At the end of the road, turn',
    'continue': 'Continue',
    'roundabout': 'Enter the roundabout',
    'exit roundabout': 'Exit the roundabout',
    'rotary': 'Enter the rotary'
  };

  const modifierMap: Record<string, string> = {
    'uturn': 'Make a U-turn',
    'sharp right': 'sharp right',
    'right': 'right',
    'slight right': 'slight right',
    'straight': 'straight',
    'slight left': 'slight left',
    'left': 'left',
    'sharp left': 'sharp left'
  };

  // Edge Case Handling
  if (maneuver.type === 'arrive') {
    if (maneuver.modifier === 'left') return 'Your destination is on the left.';
    if (maneuver.modifier === 'right') return 'Your destination is on the right.';
    return 'You have arrived at your destination.';
  }

  if (maneuver.type === 'roundabout' || maneuver.type === 'rotary') {
    if (maneuver.exit) {
      return `Take the ${formatOrdinal(maneuver.exit)} exit ${name}`;
    }
  }

  // General Case Construction
  const action = typeMap[maneuver.type] || 'Continue';
  const direction = modifierMap[maneuver.modifier || ''] || '';
  
  if (action === 'Turn' || action === 'Head' || action === 'Keep' || action === 'Merge') {
    return `${action} ${direction} ${name}`.trim();
  }

  if (maneuver.modifier === 'uturn') {
    return `Make a U-turn ${name}`.trim();
  }

  return `${action} ${name}`.trim();
}

function formatOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
```

---

## 3. Selecting the Correct Instruction During Navigation

While navigating, the UI must show the user the *next* thing they need to do, not the step they are currently on.

If the user is on `Step 0` (driving down Main St), the action they need to take is at the *end* of `Step 0`, which is the `maneuver` belonging to `Step 1` (e.g., Turn right onto Broad St).

### Implementation Logic
```typescript
function getCurrentInstruction(steps: OSRMStep[], currentStepIndex: number): string {
  // If we are on the very last step, we are arriving
  if (currentStepIndex >= steps.length - 1) {
    return buildInstruction(steps[steps.length - 1]);
  }
  
  // Otherwise, the instruction we need to show is the maneuver for the NEXT step
  return buildInstruction(steps[currentStepIndex + 1]);
}
```

---

**Previous:** [Polyline Encoding](./07_polyline.md) | **Next:** [Forward Geocoding](../06_GEOCODING/02_forward_geocoding.md)
