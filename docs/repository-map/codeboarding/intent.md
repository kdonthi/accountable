# CodeBoarding · Product intent

*An independent reconstruction from public materials. See the [specification](spec.md) for evidence and proposed design choices.*

## Problem

A developer joining a project sees folders and files. A reviewer sees changed lines. Both have to reconstruct which parts of the system work together and why a change matters. A hand-drawn architecture diagram helps until the implementation moves on.

## Intended outcome

Give developers a map they can question. Start with what the software does, follow a connection to the code that supports it, and see how a proposed change alters that picture.

A reviewer should be able to explain why a change deserves attention. For example, a new call from checkout to a sign-in service means checkout now depends on that service. The reviewer can follow the call and check how checkout handles failure. The diagram alone cannot establish that checkout will fail.

## Users

- **New contributors** need to find where a responsibility lives and which code to read first.
- **Authors and reviewers** need to see which components changed, which connections appeared or disappeared, and which lines explain the change.
- **Maintainers** need to refresh and share the same understanding through documentation, pull requests and coding assistants.

## Scope

Turn a repository into a hierarchy of components with plain-language descriptions, dependencies and source references. Let the shape of the code guide how far each area expands. Support exploring one version, reviewing two versions and publishing a readable snapshot.

Inputs are repository contents, analysis settings and, for review, a comparison version. An existing analysis should also be usable on its own. Outputs are a portable architecture map, an interactive review and optional documentation.

The map describes static structure. Runtime behavior, correctness and approval remain matters for investigation and human judgment. Users must be able to tell what was analyzed, what was inferred and when source excerpts may leave their machine.

## How we know it works

- A newcomer can find the implementation of a named responsibility without knowing its file path.
- A reviewer can explain a new dependency and cite the lines that introduced it.
- A reviewer can find a change inside a function even when the architecture stayed the same.
- A maintainer can reopen and share an existing map without paying for another analysis.
- An unchanged revision produces no apparent code changes.

For the housing project's additional goal of tracking changes since a chosen starting version, see the [repository map intent](../intent.md).
