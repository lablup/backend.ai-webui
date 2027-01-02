# 0079 — Guaranteed scenario list in hejo

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The list of [guaranteed scenarios](#glossary) is registered in [hejo](#glossary), per service and feature. The tests of screen behaviour and their names, `@sc:<feature>.<action>`, stay in the repository's tags.
- The scenario name links an entry of the list to its test.
- This replaces part of [ADR 0071](0071-e2e-scenarios-as-tagged-tests.md): **A scenario ... is defined by the test that carries its tag** and **There is no separate list of scenarios** in its Summary, **The test is the source of the scenario** in its Decision section 1, and the rejected alternative **A scenario list in a document**. Its sections 2 (separate scenario files) and 3 (the command and the route check) stay in force, as do the tags and `test.fixme` of section 1.

## Context

- **Tags only**: ADR 0071 makes the tagged test the only source of a scenario.
- **Missing scenarios**: Tags in this repository cannot hold a scenario that is checked only through an API or a CLI, and they hold one with no test yet only after someone writes an empty `test.fixme` here.
- **Team platform**: hejo, the team's internal work platform, now registers the scenarios to guarantee by service and feature.

## Diagram

```mermaid
flowchart LR
  list["hejo<br/>guaranteed scenarios"]
  specs["*.scenario.spec.ts<br/>scenario tags"]
  routes["routes.tsx"]
  exclusions["scenario-exclusions.json"]
  check["e2e:scenarios check"]
  list <-->|"scenario name"| specs
  specs -->|"tags"| check
  routes -->|"screen routes"| check
  exclusions -->|"exclusions"| check
```

## Decision

### 1. hejo holds the list and the tags hold the tests

- **List**: hejo decides which scenarios are guaranteed.
- **Tests**: A test of screen behaviour and its `@sc:<feature>.<action>` tag are in this repository.
- **Name**: The list and the tag use the same name. The link holds because a name never changes once used (`e2e/README.md`).

### 2. A scenario that only a tag names

- **Test run**: The test runs as before.
- **Guaranteed**: If the scenario is to be guaranteed, its author registers it in the list under the tag's name.
- **Not guaranteed**: Otherwise its author removes both the `@scenario` and `@sc:` tags and moves the test to a spec that is not a scenario file.
- **Last scenario of a route**: If the screen needs no scenario, the author adds the route with a reason to `e2e/scenario-exclusions.json`. If it needs one, the route keeps another scenario or a `test.fixme`.

### 3. A scenario that only the list names

- **No test yet**: The scenario stays in the list without a test. Whoever writes the test uses the list's name.
- **Cannot run**: A scenario that cannot run is a `test.fixme` that says why, as before.
- **Uncovered route**: If `check` fails because a screen route has no tagged scenario, the author adds a `test.fixme` that says why, under the list's name.
- **API or CLI only**: A scenario checked only through an API or a CLI is only in the list, with no tag or `test.fixme` in this repository.

### 4. No command compares the list with the tags

- **Check**: `pnpm run e2e:scenarios check` reads the tags, the routes, and `e2e/scenario-exclusions.json`, as before.

## Rejected alternatives

- **Tags as the only source**: One place holds both the name and the test. It is rejected because it cannot hold a scenario that is checked only through an API or a CLI, and it holds one with no test yet only after someone writes an empty `test.fixme` in this repository.
- **A list in a repository document**: Anyone who reads the repository can read it. It is rejected because it drifts from the tests, as ADR 0071 states, and it cannot be viewed together with the results of other repositories.
- **A list in hejo without tags**: Each name is written in one place. It is rejected because the repository would no longer tell which test covers which scenario.

## Consequences

- **Undetected differences**: Nothing reports a name that is only in the list or only in a tag.
- **Route coverage**: `check` fails a screen route that has neither a tagged scenario nor an exclusion entry, so a scenario that is only in the list does not satisfy it.
- **Outside readers**: The repository is public and hejo is internal, so a contributor outside the team cannot read the list.

## Sources

- #11969 (epic), 2027-01-02.
- Related: [ADR 0071](0071-e2e-scenarios-as-tagged-tests.md), `e2e/README.md`.

## Glossary

| Term                | Meaning                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Guaranteed scenario | A scenario, one thing a user does, that the team has registered as one the product must keep working. |
| hejo                | The team's internal work platform.                                                                    |
