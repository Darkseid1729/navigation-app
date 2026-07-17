# Routing Engine Overview

> **Document:** `05_ROUTING/01_routing_engine.md`  
> **Purpose:** Introduce the concept of a routing engine, the mathematical graph problem it solves, and its role in the application.

---

## 1. What is a Routing Engine?

A routing engine is a specialized software system designed to find the optimal path between two or more points on a transportation network.

In our application, the user sees a map with roads. But a routing engine doesn't "see" a map. It sees a massive mathematical **Graph**.

## 2. The Road Network as a Graph

To a routing engine, the Earth is composed of:
- **Nodes (Vertices):** Intersections or dead ends.
- **Edges (Links):** The road segments connecting the nodes.

Each edge has a **weight** (or cost). When calculating a driving route, the weight is usually the estimated **travel time** in seconds.

```
Node A (Home) 
  │
  ├── Edge 1 (Main St) ── Weight: 120 seconds
  │
Node B (Intersection)
  │
  ├── Edge 2 (Highway) ── Weight: 300 seconds
  │
Node C (Work)
```

The goal of the routing engine is to find a sequence of edges from the Origin Node to the Destination Node where the **sum of all weights is the absolute minimum**.

## 3. The Complexity of Routing

If you only have 3 nodes, finding the shortest path is trivial. 

However, the OpenStreetMap road network of North America contains over **50 million nodes**. Finding the absolute shortest path across 50 million nodes in less than 1 second requires highly advanced computer science algorithms.

Furthermore, a real-world routing engine must account for:
- One-way streets.
- Turn restrictions (No left turn from 9 AM to 5 PM).
- Different vehicle types (Cars can go on highways, bicycles cannot).
- U-turn penalties (Adding 60 seconds of "cost" to discourage the algorithm from picking paths that require U-turns).

## 4. Why We Don't Build This From Scratch

Writing a basic Dijkstra algorithm in JavaScript is easy and makes a great computer science 101 homework assignment. 

Writing a routing engine that can parse 50 gigabytes of global OpenStreetMap data, compile a graph taking into account thousands of complex turn restrictions, and serve queries in 2 milliseconds via an HTTP API is a monumental engineering task.

This is why we use **OSRM (Open Source Routing Machine)**. We offload the heavy graph theory math to a dedicated C++ engine.

---

**Previous:** [Sensor Fusion](../04_GPS/06_sensor_fusion.md) | **Next:** [OSRM Deep Dive](./02_osrm.md)
