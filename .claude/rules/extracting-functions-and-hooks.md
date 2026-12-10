# Extracting Functions, Inner Components and Hooks

Read this before you move code out of a component into a function, an inner
component or a hook. **Extract when the piece has a meaning of its own. Being
repeated, long or easier to test is not that meaning.**

## Why

Every extraction puts a name between the reader and the code. A good name
removes the need to open the body. A name that exists only to remove
repetition hides what the component does, and the reader opens it anyway. This
came up again and again in review:

- A one-line `<Token>` render became its own component, two files shared a
  label list through a `use…Options()` hook, and a helper was split out of a
  cell only to give it a unit test. All three went back inline (#10368).
- A three-field object literal written twice became a `newMountEntry()` helper.
  The literal reads better where it is used.
- A modal's mutation result went through `showFailure` / `errorsOf` / `settle`.
  Sibling modals handle it inline in `onCompleted` / `onError` (#10101).
- A shared query hook parsed its response for one caller. Shared hooks return
  the response as it came (#10279).

## Rules

### Functions

1. **The number of call sites does not decide.** Two or more uses do not
   require a function, and one use does not forbid it.
2. **Extract when both hold:**
   - the function is general: it means something away from this component and
     this data, so it could live in `helper/` and nobody would ask where it
     came from;
   - its name says everything it does. A caller who reads only the name is not
     surprised by the body.
3. **Do not hide behaviour to remove repetition.** A branch, a side effect
   (`message.*`, navigation, a mutation, `setState`) or a fallback value stays
   where the reader of the component sees it. When the honest name would be
   `handleXAndMaybeY`, keep the code inline.
4. **Small literals and one-line expressions stay inline**, repeated or not.
5. **Do not extract to make a unit test possible.** Test the component.

### Inner components and render functions

6. **Do not define a component or a `renderX()` function inside a component
   body** to share JSX that repeats in it. Write the JSX where it renders;
   for a list, `map` over the data. When the piece has a job of its own, make
   it a real component with its own props (and its own fragment when it reads
   GraphQL data), placed by ADR 0024.

### Hooks

7. **A hook is for a behaviour**: something the component does or keeps track
   of, with state, an effect or a mutation behind one name
   (`useUnblockUserLogin`, `useRouteAccess`). A query inside such a hook is
   fine.
8. **Do not wrap a query in a hook because several places run it.** Each
   component declares the data it reads in its own fragment or query. Two
   components that select the same fields are not a duplication to remove.
9. **A hook whose only content is a query** is right only when it returns data
   with a meaning the raw response does not have
   (`useCurrentUserProjectRoles` returns `projectAdminIds`). When it would
   return the response unchanged, it adds a name and nothing else: write the
   query in the component.
10. **A shared data hook that already exists** returns the response as it
    came and takes explicit options. Callers do the formatting
    (`react.instructions.md`, Composition).

## Pattern

### ❌ Wrong — an inner render function to remove repeated JSX

```tsx
const SessionSummary = ({ sessionFrgmt }) => {
  "use memo";
  const session = useFragment(fragment, sessionFrgmt);
  const renderRow = (label: string, value: ReactNode) => (
    <BAIFlex justify="between">
      <BAIText type="secondary">{label}</BAIText>
      {value}
    </BAIFlex>
  );
  return (
    <>
      {renderRow(
        t("session.Status"),
        <SessionStatusBadge sessionFrgmt={session} />,
      )}
      {renderRow(t("session.Owner"), session.owner?.email)}
    </>
  );
};
```

### ✅ Correct — a layout component that already exists, rows written out

```tsx
<BAIMetadataList>
  <BAIMetadataListItem label={t("session.Status")}>
    <SessionStatusBadge sessionFrgmt={session} />
  </BAIMetadataListItem>
  <BAIMetadataListItem label={t("session.Owner")}>
    {session.owner?.email}
  </BAIMetadataListItem>
</BAIMetadataList>
```

### ❌ Wrong — a hook that only wraps a query used in two places

```tsx
export const useResourceGroups = () =>
  useLazyLoadQuery<useResourceGroupsQuery>(
    graphql`
      query useResourceGroupsQuery {
        resourceGroups {
          edges {
            node {
              id
            }
          }
        }
      }
    `,
    {},
  );
```

### ✅ Correct — each component selects what it renders

```tsx
const ResourceGroupSelect = ({ queryRef }) => {
  "use memo";
  const data = useFragment(
    graphql`
      fragment ResourceGroupSelect_query on Query {
        resourceGroups {
          edges {
            node {
              id
            }
          }
        }
      }
    `,
    queryRef,
  );
  // …
};
```

### ✅ Correct — a hook for a behaviour, with a mutation inside

`react/src/hooks/useUnblockUserLogin.ts`: the caller gets one function that
clears a login block. The mutation, the two aliases it needs and the result
message are that behaviour, and the name says so.

## How to decide

Ask these before extracting. One "no" means the code stays inline.

- Can I name it without `And`, `Maybe`, `Helper`, `Wrapper`, `Inner` or
  `render`?
- Would a reader who sees only the name predict every branch and side effect
  in the body?
- Does it mean something outside this file?
- For a hook: is it a behaviour, or data with a new meaning? "The same query,
  somewhere else" is neither.

## Related

- `.github/instructions/react.instructions.md` — Composition (changing an
  existing component, data hooks) and Relay (orchestrator and fragment).
- `docs/adr/0024-per-page-placement-by-usage-count.md` — where a module lives
  once it does have a job of its own.
- `comment-density.md` — the same idea for comments: say only what the code
  cannot.
- `REVIEW.md` — "A layer the change did not need" is where a reviewer reports
  a breach of this rule.
