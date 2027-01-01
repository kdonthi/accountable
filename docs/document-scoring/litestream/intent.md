# Litestream · Bounded replication shutdown

## Problem

An operator stopping a SQLite replica can wait indefinitely for an unresponsive destination. An apparently clean exit can hide unreplicated writes.

## Intended outcome

Finish the last sync when possible. Otherwise stop within a known budget and clearly signal that replication may be incomplete.

## Scope

Cover the process shutdown path, including a stop during startup. Exclude restoring databases and changing the replication protocol.

## Success

A stalled replica cannot hold shutdown past the configured deadline. An interrupted final sync never reports success.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/benbjohnson/litestream#readme)

[Plan](plan.md) · [Specification](spec.md)
