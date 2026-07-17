# A* (A-Star) Algorithm

> **Document:** `05_ROUTING/05_astar.md`  
> **Purpose:** Explain A* as an improvement over Dijkstra, and why OSRM goes even further.

---

## 1. The Problem with Dijkstra

As established, Dijkstra's algorithm explores the road network uniformly in all directions. If you are routing from London to Edinburgh (North), Dijkstra spends half of its computational time exploring roads pointing South towards Brighton, which is a massive waste of CPU cycles.

## 2. The A* Improvement: The Heuristic

The A* algorithm fixes this by introducing a **Heuristic**—a "rule of thumb" or educated guess about which direction is best.

In Dijkstra, nodes are prioritized based solely on:
`g(n)` = The exact known cost from the Origin to Node n.

In A*, nodes are prioritized based on:
`f(n) = g(n) + h(n)`

Where:
- `g(n)` is the exact known cost from Origin to Node n.
- `h(n)` is the *estimated* cost from Node n to the Destination.

### The Haversine Heuristic
For navigation, `h(n)` is usually the straight-line (Haversine) distance from Node n to the Destination, divided by the maximum speed limit on the map (to convert distance into time).

Because A* knows the straight-line direction to the destination, it prioritizes exploring roads that physically point towards the destination. The search area changes from a uniform circle to an elongated oval pointing at the target.

## 3. Why OSRM Doesn't Use A*

While A* is much faster than Dijkstra, it is still too slow for continental-scale routing. If a mountain range or a large river (without a bridge) is between you and the destination, A* will stubbornly try to go straight towards it, get stuck, and have to backtrack, exploring millions of nodes.

To achieve sub-second response times, OSRM requires preprocessing the map using **Contraction Hierarchies**.

---

**Previous:** [Dijkstra Algorithm](./04_dijkstra.md) | **Next:** [Contraction Hierarchies](./06_contraction_hierarchies.md)
