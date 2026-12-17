---
name: relay-mutation-store-updates
description: >
  Use when writing `if (success) updateFetchKey()`, an `onRequestClose`
  handler, or any refetch after a mutation; when building the input of a v2
  update mutation from form values; when handling a v2 partial bulk payload
  or an input validation error; when a setting modal handles both create and
  update behind one fragment prop; when choosing a mutation's response
  selection set; or when debugging "the list doesn't refresh after saving" /
  "why is it fetching twice" / "saving cleared a field I did not touch".
  Covers when Relay patches the normalized store on its own, and when a
  refetch is genuinely the right answer, against the v2 Go API.
---

# Relay Mutation → Store Updates

The rule this skill exists to enforce:

> **A refetch after an update mutation is a bug, not a refresh.**
> v2 update mutations return the entity, so Relay patches the normalized
> store by `id`. Refetch only when **list membership** changes.

## Activation Triggers

- Writing or reviewing `onRequestClose={(success) => { if (success) updateFetchKey(); }}`
- Building the `input` of an `update*` mutation from form values
- Handling a `PartialBulk*Payload` (`successes`, `failed`)
- Showing a `request_validate_bad-request` error on the form
- A modal takes a nullable `*Frgmt` prop and branches create vs update inside
- Choosing the selection set of a `mutation` payload

## 1. The decision table

Ask **what changed**, not **did it succeed**.

| Write                                                         | What to do                                                                                                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| update, restore, terminate request, state request             | Spread the fragments the screen reads (row, detail) on the returned entity. **No refetch** (§2).                                                                    |
| Same, but a changed field is in the list's **filter/orderBy** | **Still no refetch — patch the row.** The row may stop matching the active filter, and that is accepted; every list carries a manual refresh (`BAIFetchKeyButton`). |
| partial bulk update, restore                                  | Spread the row fragment on `successes`; show `failed` when it is not empty (§4).                                                                                    |
| create, soft delete (row leaves the list), purge              | List membership changed: refetch the list query (fetchKey, §6). A soft delete response with `state: DELETED` already patches a detail screen.                       |
| unlink                                                        | Select `purgedId @deleteRecord`. A page showing `totalCount` of that relation is not patched, so refetch it.                                                        |
| link                                                          | Refetch the relation page.                                                                                                                                          |

Do not write a store `updater` by hand: a v2 page has no connection handler,
so inserting into a list from an updater is guesswork.

## 2. Update: spread the fragment on the returned entity

A v2 single create, update, soft delete, restore and purge return the entity
itself (`Domain!`, `Session!`). Spread the fragment the UI reads so the
selection set cannot drift out of sync with the component:

```graphql
mutation DomainSettingModalUpdateMutation(
  $id: UUID!
  $input: UpdateDomainInput!
) {
  updateDomain(id: $id, input: $input) {
    ...DomainTableRow_domain # ← the fragment the row already renders
    ...DomainDetail_domain
  }
}
```

Every field the UI reads that the mutation could change must be covered.
A partial selection set gives you the worst of both: no refetch _and_ no store
update. Before removing a refetch, diff the fields the component's fragment
reads with the fields the payload returns.

Server-derived fields you did not send (state, timestamps) come back on the
entity too; select them.

## 3. Update input: send only the changed fields

A v2 update input leaves a missing field as it is and clears a nullable field
sent as `null`; a non-null field sent as `null` keeps its value. Sending the whole form therefore clears every empty field. Build the
input with `buildUpdateInput` (`backend.ai-ui`), which keeps only the fields
that differ from the initial values and sends a cleared field as `null`:

```tsx
const input = buildUpdateInput(initialValues, values);
commitUpdate({ variables: { id: domain.entityId, input } });
```

Map form names to input names before the call when they differ. If the
result is empty, skip the mutation. A cleared antd `Input` gives `''`, which
is sent as `''`; map it to `null` when the field should be cleared.

### Input validation errors

An input that breaks a rule fails with `extensions.code`
`request_validate_bad-request` and `extensions.errors: [{ field, rule, param }]`,
where `field` is the JSON path inside the input argument (`name`,
`parts[1].label`). For a list argument the path starts with the element
(`[0].name`); for a rule on the argument itself (such as the length of a
list) it is the argument name. Show them on the form fields:

```tsx
const { getFormFieldErrors } = useErrorMessageResolver();
// in the catch / onError of the mutation
const fieldErrors = getFormFieldErrors(error, {
  mapPath: (path) => (path[0] === "name" ? ["domainName"] : path),
});
if (fieldErrors.length > 0) formRef.current?.setFields(fieldErrors);
else message.error(getErrorMessage(error));
```

`mapPath` returns `null` for a field that has no form field; show the error
message for that case.

## 4. Partial bulk: check `failed`

`PartialBulk<X>Payload { successes, failed }` answers 200 even when some or
all items failed. `failed` items carry `message` and the identifying fields
(`id`, `index` for a create, the two UUIDs for a relation). Spread the row
fragment on `successes` so the store is patched, and show `failed` with
`usePartialBulkFailures` and `BAIBulkErrorModal`:

```tsx
const { report, bulkErrorModalProps } = usePartialBulkFailures<Failure>(
  (failure) => failure.id,
);
// after the mutation
if (!report(result.partialBulkUpdateDomain.failed)) onRequestClose(true);

<BAIBulkErrorModal<PartialBulkFailureRow<Failure>>
  columns={failureColumns}
  alertDescription={t("...")}
  {...bulkErrorModalProps}
/>;
```

The row key goes in its own property and reaches the modal as `idKey`, so a
failure's own `key` field (the label key of `PartialBulkSetEntityLabelFailure`)
stays as it is.

A partial bulk create or soft delete still changed list membership: refetch
the list when `successes` is not empty (§6).

## 5. Keep `success` honest — decide the refetch at the call site

`onRequestClose(success: boolean)` means **the mutation succeeded**. Pass it
truthfully. Do **not** pass `false` after a successful update to suppress a
refetch: `false` already means "cancelled".

**The fragment prop is the discriminator.** A setting modal that handles both
paths takes a nullable `*Frgmt` — null means create, non-null means update.
The caller branches on it: `if (success && entityFrgmt === null) refetch()`.

```tsx
<ResourcePresetSettingModal
  resourcePresetFrgmt={editingResourcePreset}
  open={!!editingResourcePreset || isCreating}
  onRequestClose={(success) => {
    // read the fragment BEFORE the resets below
    if (success && !editingResourcePreset) {
      startRefetchTransition(() => updateResourcePresetsFetchKey());
    }
    setEditingResourcePreset(null);
    setIsCreating(false);
  }}
/>
```

If a caller genuinely cannot know, enrich the result rather than lying about
success (`onOk('create' | 'modify')`).

## 6. Create and delete: refetch

**Refetch the list. Don't patch the page.** `@appendEdge` breaks under
pagination, sorting and filtering, where the new row's position is decided
server-side. The one `@appendEdge` in the tree
(`packages/backend.ai-ui/src/components/fragments/BAIImportArtifactModal.tsx`)
predates this rule.

## 7. When an update may refetch too

- The mutation has **side effects on other entities** the payload doesn't
  cover (e.g. changing a resource policy recomputes several users' quotas).
- **Aggregates** shown alongside the list (counts, totals, usage).

Leave a one-line reason in these cases. After an update, an unexplained
refetch reads as the anti-pattern.

## Review Checklist

- [ ] No `if (success) updateFetchKey()` where the mutation was an **update**
- [ ] The update input comes from `buildUpdateInput`, not the whole form
- [ ] The update payload spreads the fragments the UI reads
- [ ] A partial bulk payload's `failed` is shown, not ignored
- [ ] An input validation error is shown on the form fields (`getFormFieldErrors`)
- [ ] `success` is passed truthfully; the refetch decision lives at the call site
- [ ] Create/delete refetch the list — no `@appendEdge` added, no hand-written `updater`
- [ ] Unlink uses `purgedId @deleteRecord`
- [ ] A refetch after an **update** has a comment naming why the store can't be patched
