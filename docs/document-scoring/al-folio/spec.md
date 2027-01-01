# al-folio · Publication lists from a bibliography

## Evidence

The theme generates publication pages from BibTeX and treats bibliographic data as editable content. [Project guide](https://github.com/alshedivat/al-folio#readme)

## Proposed requirements

- R1. Render one entry per unique citation ID.
- R2. Do not require an external link.
- R3. Report duplicate IDs before publishing.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Correct a title without changing its key | Show a single updated listing. |
| Omit the paper URL | Show its citation without an empty link. |
| Repeat a citation key | Name both conflicting entries and block the build. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
