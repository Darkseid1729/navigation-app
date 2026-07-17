# Contraction Hierarchies

> **Document:** `05_ROUTING/06_contraction_hierarchies.md`  
> **Purpose:** Explain the Contraction Hierarchies algorithm — the key innovation that makes OSRM return route results in milliseconds even over continental-scale road networks.

---

## 1. The Problem: Why Dijkstra Alone Is Too Slow

Let's understand the performance problem first.

The road network of the continental United States has approximately:
- **50 million nodes** (intersections and road endpoints)
- **120 million edges** (road segments)

If we run standard Dijkstra's algorithm from New York to Los Angeles:
- Dijkstra must explore nodes in order of distance from the origin
- It might need to explore **millions of nodes** before reaching Los Angeles
- On a modern computer, this takes **seconds to minutes**
- Users expect route results in **under 1 second**

Standard Dijkstra is simply too slow for real-world navigation. We need something dramatically faster.

---

## 2. The Key Insight of Contraction Hierarchies

The fundamental insight of CH is that **not all intersections are equally important**.

Consider these two intersections:

```
Type 1: Dead-end residential street intersection
────────────── Lane A ──────────────
                    │
                    │ Dead End Rd
                    │
                    ● (intersection)
                    │
                    │
                    (dead end)

Type 2: Major highway junction
═══════════════ I-95 North ═══════════════
                      │
                      │ I-495 interchange
                      │
══════════════ I-495 East ════════════════
```

The dead-end residential intersection is almost never part of a long-distance route. The highway interchange is part of **almost every** long-distance route in its region.

Contraction Hierarchies exploits this: **assign each node an "importance" rank, then use this ranking to speed up routing queries**.

---

## 3. The Two Phases of Contraction Hierarchies

### Phase 1: Preprocessing — Build the Hierarchy

The preprocessing phase builds an augmented graph that can be searched extremely quickly.

#### Step 1: Rank All Nodes by Importance

Each node is assigned an "importance" score based on:
- **Edge difference:** How many new shortcut edges would be needed if this node were removed
- **Deleted neighbors:** Fewer neighbors removed = lower importance
- **Level:** Depth in the hierarchy
- **Shortcuts added/deleted:** Net change in edges

Lower importance = contracted (removed) first.

#### Step 2: Contract Nodes Iteratively

Starting from the least important node, we "contract" (remove) it:

```
Before contracting node B:
     A ──5──► B ──3──► C
              │
              └──4──► D

B lies on the shortest paths:
  A → C (cost: 5+3=8)
  A → D (cost: 5+4=9)

After contracting node B:
     A ──8──► C    (shortcut edge: A→C, cost 8)
     A ──9──► D    (shortcut edge: A→D, cost 9)

B is removed from the graph.
```

This is repeated for every node in order of increasing importance. Each time a node is removed, shortcuts are added to preserve shortest path distances between its neighbors.

#### Step 3: The Resulting Graph

After all contractions:
- The original graph has been augmented with shortcut edges
- Each node has been assigned a level (rank)
- Higher-ranked nodes = more important = part of more routes
- The graph now encodes a complete hierarchy of the road network

```
LEVEL 4 (highest importance): ●──────────────●
                               Major highways
LEVEL 3:                       ●────●────────●
                               Arterial roads
LEVEL 2:                       ●──●──●──●
                               Local streets
LEVEL 1 (lowest importance):   ●●●●●●●●●●●●●
                               Residential dead-ends
```

---

### Phase 2: Query — Find a Route in Milliseconds

With the hierarchy built, routing queries become dramatically faster.

#### The Bidirectional Search

OSRM uses a **bidirectional Dijkstra** search that works "upward" in the hierarchy:

```
Origin (A)                    Destination (Z)
    │                              │
    │ Forward search               │ Backward search
    │ (expands upward)             │ (expands upward)
    ▼                              ▼
    ●                              ●
   / \                            / \
  ●   ●                          ●   ●
 / \ / \                        / \ / \
●   ●   ●  ◄── Meet here ──►  ●   ●   ●
           (at high-level nodes)
```

#### Why "Upward Only" is Valid

Because we only move upward in the hierarchy:
- We never explore low-importance roads that can't be part of the optimal route
- The search space is tiny compared to standard Dijkstra
- The two searches meet in the middle, at high-importance nodes (highways, major intersections)

#### Meeting Point

The algorithm finds the node `m` where:
```
forward_distance(origin → m) + backward_distance(m → destination)
```
is minimized. This gives the shortest path.

#### Path Unpacking

The path found through the CH graph contains shortcut edges (artificial shortcuts). These must be "unpacked" back into the real road segments to generate turn-by-turn instructions.

```
CH path found:
A ──(shortcut 8km)──► M ──(shortcut 5km)──► Z

Unpacked to real path:
A ──2km──► B ──3km──► C ──3km──► M ──2km──► X ──3km──► Z
```

Each shortcut knows which intermediate nodes it skips, so unpacking is recursive and fast.

---

## 4. Performance Comparison

| Algorithm | Time Complexity | Real-World Speed |
|---|---|---|
| Dijkstra | O(n log n) | 1-10 seconds on US road graph |
| A* | O(n log n) with heuristic | 0.5-5 seconds |
| Contraction Hierarchies | O(√n) in practice | 1-5 **milliseconds** |

CH achieves **1,000-10,000x speedup** over standard Dijkstra on realistic road networks.

---

## 5. Trade-offs

| Advantage | Disadvantage |
|---|---|
| Extremely fast query time (~1ms) | Preprocessing takes minutes to hours |
| Optimal routes guaranteed | Cannot handle real-time traffic updates |
| Scales to continental road networks | Preprocessing must be repeated if road network changes |
| Works with any edge weight | Preprocessing is memory-intensive |

### The Traffic Problem

CH's biggest limitation is that it cannot incorporate real-time traffic data efficiently. If a road closes, the entire CH graph would need to be rebuilt.

For our MVP, this is acceptable — we don't support traffic. If traffic support is needed in the future, OSRM's Multi-Level Dijkstra (MLD) algorithm supports **customizable weights** without full reprocessing.

---

## 6. Visual Summary

```
┌────────────────────────────────────────────────────────────┐
│              CONTRACTION HIERARCHIES SUMMARY                │
│                                                            │
│  PREPROCESSING (done once, offline)                        │
│  ──────────────────────────────────                        │
│  OSM Data → Rank nodes → Contract low-importance nodes     │
│  → Add shortcut edges → Build hierarchy                    │
│                                                            │
│  QUERY (done for every route request, ~1ms)                │
│  ──────────────────────────────────────────                │
│  Origin → Search upward → Meet destination search          │
│  → Find minimum combined distance → Unpack shortcuts       │
│  → Return real path with turn-by-turn steps                │
└────────────────────────────────────────────────────────────┘
```

---

## 7. Why This Matters for Our Application

When a user clicks "Get Directions" and enters two coordinates, this entire process happens:

1. The OSRM server receives the coordinates
2. It snaps them to the nearest road graph nodes
3. It runs bidirectional CH Dijkstra
4. It unpacks the result into real road segments
5. It generates GeoJSON geometry and turn-by-turn steps
6. It returns the full response JSON

**All of this in ~1-5 milliseconds server-side.** The main latency in the user experience is the HTTP round trip and network transfer time, not the routing computation.

---

**Previous:** [A* Algorithm](./05_astar.md) | **Next:** [Polyline Encoding](./07_polyline.md)
