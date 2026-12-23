# SchedulingProfileDetailPage

- Route: `/admin/scheduler/profiles/:profileId` (menu "Scheduler"), superadmin only.
- The one place a scheduling profile's values are changed. System Settings, Resources (the resource group drawer) and the Scheduler Fair Share tab only show them and link here through `react/src/helper/schedulingProfilePath.ts`.
- One scheduling profile, a category at a time. The category is the search param `tab`; below `md` the category list shows until one is picked.
- Each category is its own component with its own fragment (`components/`). "Edit" turns its values into inputs inside `SchedulingProfileEditForm`, which saves only the changed values and asks before unsaved input is left. One category is edited at a time. "Edit" puts `tab` in the URL so a narrower screen keeps the form, and the form is locked while it saves.
- `schedulerSettings` and `handlerOptions` are replaced as a whole by the server, so the keys with no input are sent back. The Fair Share slot weights have their own mutation, sent after the values.
- A value marked "Not applied yet" is stored and not used by the server (`isNotApplied` in the category components).
- Project-agnostic admin page (ADR 0001).
