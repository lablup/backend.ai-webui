---
navTitle: Idle Sessions
---

<a id="idleness-checks"></a>

# Idleness checks

Backend.AI supports three types of inactivity (idleness) criteria for automatic garbage
collection of compute sessions: Max Session Lifetime, Network Idle Timeout, and Utilization
Checker.

The criteria that apply to a running session are shown in the **Reclamation Status**
row of the session detail panel, together with the time remaining before each one
would terminate the session. The row appears while the session is running and at
least one of its idle checks has a countdown, whether that countdown still has
days to go or only minutes.

![=718px](../images/idle_checks_column.webp)

The meaning of idle checkers are as follows. Click the question-mark (`?`) icon
next to the **Reclamation Status** label to open a dialog with the full
explanation of each one.

- Max Session Lifetime: Force-terminate sessions after this time from creation.
  This measure prevents sessions from running indefinitely.
- Network Idle Timeout: Force-terminate sessions that do not exchange data with the user (browser
  or web app) after this time. Traffic between the user and the compute session continuously occurs
  when the user interacts with an app, like terminal or Jupyter, by keyboard input, Jupyter cell
  creation, etc. Jupyter cell creation, etc. If there is no interaction for a certain period, the
  condition of garbage collection will be met. Even if there is a process executing a job in the
  compute session, it is subject to termination if there is no user interaction.
- Utilization Checker: Resources allocated to a compute session are reclaimed
  based on the utilization of those resources. The decision to delete is based on
  the following two factors:

  - Grace Period: The time during which the utilization idle checker is
    inactive. Even with low usage, the compute session won't be terminated during
    this period. However, once the grace period is over, if the average
    utilization remain below the threshold during the set idle timeout period,
    the system can terminate the session at any time. The grace period is
    merely a guaranteed duration during which termination does not occur. This
    measure is primarily for efficient management of low-usage GPU resources.
  - Utilization Threshold: If the resource utilization of a compute session does
    not exceed the set threshold for a certain duration (idle timeout), that
    session will be automatically terminated. For example, if the accelerator
    utilization threshold is set to 1%, and a compute session shows a
    utilization of less than 1% over the idle timeout, it becomes a target for
    termination. Resources with empty values are excluded from the garbage
    collection criteria.

:::note
After the grace period, sessions can be terminated anytime if utilization
remains low. Briefly using the resources does not extend the grace period.
Only the average utilization over the last idle timeout is considered.
:::

:::note
Depending on the environment settings, the idle checkers that apply and the
resource types listed for the utilization checker may be different.
:::

<a id="reclamation-status"></a>

## Reclamation Status

The session list includes a **Reclamation Status** column that tells you at a
glance how close each session is to being reclaimed by the utilization checker.
The same badge replaces the plain label of the utilization entry in the
**Reclamation Status** row of the session detail panel.

The badge has three levels, described in the popover legend as:

- **Safe**: The current average utilization is comfortably above the threshold.
- **Warning**: The current average is above the threshold, but close to it.
- **At risk**: The current average is below the threshold.

The badge changes level before the average actually falls below the threshold, so a
session can show **At risk** while its current average is still above the configured
value. Treat it as an early warning that leaves you time to react, not as a report
that the threshold has already been crossed.

Sessions that the utilization checker does not apply to, and sessions for which
no measurement is available yet, show `-` in the column. In the session detail
panel, an entry whose first reclamation decision has not been made yet reads
**Checking reclamation status** in place of the remaining-time tag.

Hover the information (i) icon next to the badge to open a popover with the
details behind the level:

- The condition sentence, which states whether resources are reclaimed when
  **any** of the listed conditions stays at the at-risk level or only when
  **all** of them do. Which sentence appears depends on how your administrator
  configured the checker.
- One row per measured resource, each with its own level badge and the current
  average against the configured threshold, in the form
  `(current 12% | threshold 5%)`.
- A legend describing the criterion for each of the three levels.

Resources without a measurement are listed with a dash and do not affect the
overall level.

As the countdown on the utilization entry gets short, the remaining-time tag next to
it takes on the same color as the badge, so a countdown shown in red belongs to a
session about to be reclaimed. While there is still plenty of time left, the tag
stays plain even if the badge already shows a risk level.

![](../images/session_reclamation_status_column.webp)

![=649px](../images/session_reclamation_status_popover.webp)
