# SchedulingProfileDetailPage

- Route: `/admin/scheduler/profiles/:profileId` (menu "Scheduler"), superadmin only.
- Read-only view of one scheduling profile. The category is the search param `tab`; below `md` the category list shows until one is picked.
- Each category is its own component with its own fragment (`components/`), so an edit form can replace one category.
- A value marked "Not applied yet" is stored and not used by the server (`isNotApplied` in the category components).
- Project-agnostic admin page (ADR 0001).
