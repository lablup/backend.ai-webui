---
description: Extract a function, inner component or hook only when the piece has a meaning of its own
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# Extracting Functions, Inner Components and Hooks

Read this before you move code out of a component into a function, an inner
component or a hook. **Extract when the piece has a meaning of its own. Being
repeated, long or easier to test is not that meaning.**

## Why

Every extraction puts a name between the reader and the code. A good name
removes the need to open the body. A name that exists only to remove
repetition hides what the component does, and the reader opens it anyway.
Cases from review:

- A one-line `<Token>` render became its own component, two files shared a
  label list through a `use…Options()` hook, and a helper was split out of a
  cell only to give it a unit test. All three went back inline (#10368).
- A modal's mutation result went through `showFailure` / `errorsOf` /
  `settle`. Sibling modals handle it inline in `onCompleted` / `onError`
  (#10101).
- A shared query hook parsed its response for one caller (#10279).

## Rules

### Functions

1. **The number of call sites does not decide.** Two uses do not require a
   function, and one use does not forbid it.
2. **Extract when both hold:** the function is general (it means something
   away from this component and this data), and its name says everything it
   does.
3. **Do not hide behaviour to remove repetition.** A branch, a side effect
   (`message.*`, navigation, a mutation, `setState`) or a fallback value stays
   where the reader of the component sees it.
4. **Small literals and one-line expressions stay inline**, repeated or not.
5. **Do not extract to make a unit test possible.** Test the component.

### Inner components

6. **Do not define a component or a `renderX()` function inside a component
   body** to share JSX that repeats in it. Write the JSX where it renders, or
   make a real component with its own props when the piece has a job of its
   own. The lint rule `bai/no-nested-component` (ADR 0062) fails a new one.

### Hooks

7. **A hook is for a behaviour**: something the component does or keeps track
   of, with state, an effect or a mutation behind one name
   (`useUnblockUserLogin`). A query inside such a hook is fine.
8. **A query that several places run is rarely a reason for a hook.** Each
   component can declare the data it reads in its own fragment or query, so
   ask first whether the hook is needed at all.
9. **A hook made for a query does one of two things.** It returns data with a
   meaning the raw response does not have: a new fact worked out from it
   (`useCurrentUserProjectRoles` returns `projectAdminIds`, the projects the
   user administers). Or it returns the response as it came. Changing only
   the shape of the same data (lower-casing, renaming fields, mapping for one
   caller) is formatting, and callers do it.

## Pattern

### ❌ Wrong — an inner render function to remove repeated JSX

```tsx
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
```

### ✅ Correct — the rows written out with an existing component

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

### ❌ Wrong — a name that hides a branch and a side effect

```tsx
const handleResult = (errors) => {
  if (errors?.[0]) return message.error(errors[0].message);
  message.success(t("notification.SuccessfullyUpdated"));
  onRequestClose(true);
};
commitUpdate({ variables, onCompleted: (_, errors) => handleResult(errors) });
```

### ✅ Correct — the result handled where the mutation is committed

```tsx
commitUpdate({
  variables,
  onCompleted: (_, errors) => {
    if (errors?.[0]) {
      message.error(errors[0].message);
      return;
    }
    message.success(t("notification.SuccessfullyUpdated"));
    onRequestClose(true);
  },
});
```

## How to decide

One "no" means the code stays inline.

- Can I name it without `And`, `Maybe`, `Helper`, `Wrapper`, `Inner` or
  `render`?
- Would a reader who sees only the name predict every branch and side effect
  in the body?
- For a hook: is it a behaviour? (A hook made for a query follows rules 8
  and 9 instead.)

## Related

- `.github/instructions/react.instructions.md` — Composition.
- `REVIEW.md` — "A layer the change did not need".
