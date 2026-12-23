# SchedulerPage

- Route: `/admin/scheduler` (menu "Scheduler"), superadmin only.
- Two tabs (`?tab=`): scheduling profiles (default; list, create, clone, delete) and Fair Share. A Fair Share step address without `tab` opens Fair Share.
- `components/SchedulingProfileCreateModal.tsx` (create and clone) is shared with `SchedulingProfileDetailPage`.
- Fair share scheduling: a step view across resource group, domain, project and user, with weight settings and usage buckets (`components/FairShareItems/`).
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
