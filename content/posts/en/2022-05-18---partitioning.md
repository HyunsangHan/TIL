---
title: Partitioning
description: Partitioning is the general term for splitting large tables or indexes into smaller, more manageable chunks called partitions. In databases like MongoDB, this is also called sharding.
slug: partitioning
date: 2022-05-18T19:00
category: Database
tags:
  - Database
  - Kafka
draft: false
template: post
---

*This post is based on Chapter 6 of the well-known book Designing Data-Intensive Applications. My interpretation might be off in places, so feel free to call it out in the comments.*

## What Is Partitioning?
- Splitting a database.
- In other words, breaking large tables or indexes into smaller, easier-to-manage chunks called partitions.
  - MongoDB and Elasticsearch call a partition a shard.
- People also call it **sharding**, though partitioning is the more general term.

#### Why Partition at All?
- To improve manageability, performance, and availability.
- The main driver is **scalability**. Since each node can execute queries for its partitions independently, adding nodes can increase throughput.
  - Kind of like spinning up another pod in Kubernetes.

## Partitioning and Replication
- Partitioning and replication are usually used together.
- Through replication, a given partition is copied across multiple nodes like twins.
  - In practice, a single node doesn't just hoard leader partitions; it typically holds a mix of leader and follower partitions.

## How Should We Partition?
- Premise: We partition because we want to spread query load evenly across nodes.
  - If you go from 1 person to 10 by hiring 9 more, you should get roughly 10x the output. You don't want 1 person (a hotspot) doing all the work while 9 sit idle (skewed).
- Why not just scatter data randomly with no rules? That's easiest on writes, but terrible on reads because finding which node holds the data gets hard.

#### [Note] Quick Terminology Check
- **Skewed:** If load is skewed, partitioning loses much of its value and turns into a bottleneck.
- **Hotspots:** Partitions with disproportionately high load.

#### Partitioning Strategy 1: Key Range
- Like range sharding in MongoDB.
- Similar to books on a library shelf grouped by ranges of initial letters.
- Because keys stay sorted, locality helps and range scans are straightforward.
- Watch out for monotonically increasing keys like timestamps: the last partition can easily become a hotspot.

#### Partitioning Strategy 2: Hash of Key
- Like hash sharding in MongoDB.
- Hashing reduces skew probabilistically.
- You lose the range-scan locality of range partitioning because hashing scrambles key order.
  - [TMI] To work around this, Cassandra uses a compound primary key where the first part is hashed and the remaining columns stay ordered by range.

#### [Note] Mitigating Skewed Workloads and Hotspots
- Hash partitioning lowers hotspots, but it can't eliminate them completely. A traffic spike on a single hot key still piles load onto one place.
- Simplest mitigation: prepend or append a random number to the key (essentially hash salting).

## 4. Partitioning and Secondary Indexes
#### Document-Based Secondary Indexes
- Suppose a car marketplace stores each car as a document, partitioned by document ID. If you want to query by color, you need a secondary index on color.
- Each secondary index only covers the documents inside its own partition, so this is also called a local index.
- Because partitioning is by document ID, red cars can be spread across many partitions.
- The downside is that finding all red cars requires querying every partition and merging results. That's called **scatter/gather**. (In MongoDB, running `explain` shows `SHARD_MERGE` for this. https://oss.navercorp.com/shopping/passion-fruit/issues/2007#issuecomment-6757246)

#### Term-Based Secondary Indexes
- In the same example, you partition by color instead of document ID and maintain a global index. Reads get much faster.
- The catch is that writes can experience lag when updating the global index.

## Partition Rebalancing
- When nodes change (to add capacity, swap hardware, etc.), data needs to be redistributed. That's rebalancing.

#### Rebalancing Strategy 1: mod N (Avoid)
Changing N forces a massive reshuffle across almost everything, so it's a poor fit.

#### Rebalancing Strategy 2: Fixed Number of Partitions
Distribute data by partition, and keep the total partition count fixed to reduce complexity. (Harder to use if your business workload can't commit to a fixed count up front.)

#### Rebalancing Strategy 3: Dynamic Partitioning
Partition counts and sizes adjust to data volume over time (splitting and merging, usually within min/max bounds).

#### Rebalancing Strategy 4: Proportional to Nodes
Instead of fixing the total count globally, fix the number of partitions per node.
(Similar to adding Kafka brokers, increasing partitions, and reassigning them across brokers.)

## Routing Client Requests
When data is partitioned across multiple nodes, how does a client know which node IP to hit?

Three common approaches:

1. Hit any node (e.g., round robin). If it owns the key, great; if not, it forwards the request.
2. A routing tier acts as a load balancer and resolves the target node.
3. Partition-aware clients know the target node directly and send the request there.

#### What Is ZooKeeper?
- When nodes are added or removed, something has to notify the routing tier so routing state stays fresh. ZooKeeper often plays that role.
- [TMI] Systems like Kafka have used ZooKeeper, whereas MongoDB routes through `mongos` backed by its own config servers.

---

> [Reference]  
> Martin Kleppmann (2018), *Designing Data-Intensive Applications* (Korean edition, Wikibooks)
