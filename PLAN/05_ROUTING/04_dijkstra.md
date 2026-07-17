# Dijkstra's Algorithm

> **Document:** `05_ROUTING/04_dijkstra.md`  
> **Purpose:** Explain the foundational algorithm behind all routing engines.

---

## 1. The Foundation of Routing

Almost every modern routing engine (including OSRM) is built on top of or inspired by **Dijkstra's Algorithm**, conceived by computer scientist Edsger W. Dijkstra in 1956.

It solves the "Single-Source Shortest Path" problem: Given a graph and a starting node, what is the shortest path to all other nodes?

## 2. How it Works (Conceptual)

Imagine dropping a stone in a pond at your Origin point. The ripples expand outward in a perfect circle at a constant speed. The first ripple to touch your Destination point represents the shortest path.

In a road graph, the "ripples" expand along the roads based on their weight (travel time).

### The Algorithm Steps:

1. **Initialization:** 
   - Set the distance to the Origin node to `0`.
   - Set the distance to all other nodes to `Infinity`.
   - Create a set of "Unvisited" nodes containing all nodes.

2. **Exploration Loop:**
   - From the Unvisited set, select the node with the smallest known distance (let's call it the `Current` node). Initially, this is the Origin.
   - For the `Current` node, examine all of its unvisited neighbors.
   - Calculate the tentative distance to each neighbor: `distance to Current + weight of edge to neighbor`.
   - If this tentative distance is *less* than the neighbor's currently recorded distance, overwrite the neighbor's distance with this new, shorter value, and record that we reached this neighbor from the `Current` node.

3. **Mark Visited:**
   - Once all neighbors of the `Current` node have been evaluated, remove the `Current` node from the Unvisited set. It is now "Visited" and we have found the absolute shortest path to it.

4. **Termination:**
   - Repeat the loop until the Destination node is marked Visited.
   - Follow the recorded breadcrumbs backwards from Destination to Origin to yield the shortest path.

## 3. Why Vanilla Dijkstra is Inefficient for Navigation

Dijkstra explores in all directions equally (a circle). 

If you want to drive from New York to Los Angeles (West), Dijkstra will spend an enormous amount of time exploring the road network from New York to Florida (South) and New York to Maine (North), even though those roads obviously take you away from Los Angeles.

It evaluates millions of useless roads before finally creeping its way westward to LA.

To solve this, routing engines use **A*** (which adds a directional heuristic) or **Contraction Hierarchies** (which pre-calculates shortcuts). OSRM uses Contraction Hierarchies.

---

**Previous:** [Route Generation](./03_route_generation.md) | **Next:** [A* Algorithm](./05_astar.md)
