# Extracting Functions, Inner Components and Hooks

Read this before you move code out of a component into a function, an inner
component or a hook. **Extract when the piece has a meaning of its own. Being
repeated, long or easier to test is not that meaning.**

## Why

Every extraction puts a name between the reader and the code. A name that
exists only to remove repetition hides what the component does, and the reader
opens it anyway (#10101, #10279, #10368).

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
   own.

### Hooks

7. **A hook is for a behaviour**: something the component does or keeps track
   of, with state, an effect or a mutation behind one name
   (`useUnblockUserLogin`). A query inside such a hook is fine.
8. **A query that several places run is rarely a reason for a hook.** Each
   component can declare the data it reads in its own fragment or query, so
   ask first whether the hook is needed at all.
9. **A hook made for a query does one of two things.** It returns data with a
   meaning the raw response does not have (`useCurrentUserProjectRoles`
   returns `projectAdminIds`), or it returns the response as it came and
   leaves the formatting to its callers. It does not reshape the response for
   one caller.

## How to decide

One "no" means the code stays inline.

- Can I name it without `And`, `Maybe`, `Helper`, `Wrapper`, `Inner` or
  `render`?
- Would a reader who sees only the name predict every branch and side effect
  in the body?
- For a hook: is it a behaviour, or data with a new meaning?

## Related

- `.github/instructions/react.instructions.md` — Composition.
- `REVIEW.md` — "A layer the change did not need".
