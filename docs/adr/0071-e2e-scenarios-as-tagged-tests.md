# 0071 — E2E scenarios as tagged tests in scenario files

> [ADR 0079](0079-guaranteed-scenario-list-in-hejo.md) replaces the parts of this document that make the tags the only source of scenarios: **A scenario ... is defined by the test that carries its tag** and **There is no separate list of scenarios** in Summary, **The test is the source of the scenario** in Decision section 1, and the rejected alternative **A scenario list in a document**. The tags, `test.fixme`, and Decision sections 2 and 3 stay in force.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A scenario, one thing a user does, is defined by the test that carries its tag. There is no separate list of scenarios.
- Scenario tests live in `*.scenario.spec.ts` files under `e2e/`, apart from the other e2e specs.
- `pnpm run e2e:scenarios` lists the scenarios from those tags and checks them against the routes of the app.

## Context

- **No answer to what is covered**: The specs under `e2e/` are split into cases by screen detail, so the set of things a user can do, and which of them a test walks, cannot be read from them.
- **A list drifts**: A scenario list kept beside the tests goes stale when a test or a route changes.
- **Routes are known**: `react/src/routes.tsx` declares every screen, and the search index build already parses it.

## Diagram

```mermaid
flowchart LR
  specs["*.scenario.spec.ts<br/>tags and annotations"]
  runner["playwright test --list"]
  routes["routes.tsx"]
  exclusions["scenario-exclusions.json"]
  list["e2e:scenarios list"]
  check["e2e:scenarios check"]
  specs -->|"tags"| runner
  runner -->|"test list"| list
  runner -->|"test list"| check
  routes -->|"screen routes"| check
  exclusions -->|"exclusions"| check
```

## Decision

### 1. The test is the source of the scenario

- **Tags**: A scenario test carries `@scenario` and `@sc:<feature>.<action>`, and a `route` annotation. The test title describes the scenario.
- **Pending**: A scenario that cannot run is a `test.fixme` with a `fixme` annotation that says why.

### 2. Scenario tests are kept apart

- **Files**: Only `*.scenario.spec.ts` files hold scenarios, and every test in them is one. They are written for the scenario; the other specs are not tagged.
- **Runners**: The scenarios are Playwright tests. `e2e-agent/` holds none.

### 3. A command reads the tags through the runner

- **Collection**: The command reads the test list that Playwright reports, not the source text, so it needs no server or env file.
- **Coverage**: Every screen route has a scenario or an entry with a reason in `e2e/scenario-exclusions.json`.
- **Rules**: The writing rules are in `e2e/README.md`. On pull requests the `Typecheck` workflow runs `check` when the routes, `e2e/` or the command change.

## Rejected alternatives

- **A scenario list in a document**: It can name scenarios before they have tests. It is rejected because nothing keeps it in step with the tests; a `test.fixme` names an unwritten scenario where the test will be.
- **Tags on the existing specs**: No new tests are needed. It is rejected because their cases follow screen details, not what a user does, and many check only that an element is shown.
- **Parsing the spec sources**: It needs no runner. It is rejected because tags on `describe` blocks and shared options are resolved only by the runner.

## Consequences

- **Some overlap**: A flow can be walked both by a scenario test and by an older spec.
- **New screens**: A new screen route needs a scenario or an exclusion with a reason, or `check` fails.

## Sources

- #11969 (epic), 2026-12-28.
- Related: [ADR 0003](0003-committed-search-index-artifact.md) (the search index build), `e2e/README.md`, `scripts/e2e-scenarios/index.mjs`.

## Glossary

- **Scenario**: One thing a user does, named `<feature>.<action>`.
- **Screen route**: A path of the app that shows a screen; a path that only redirects is not one.
