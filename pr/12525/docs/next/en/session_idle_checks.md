---
navTitle: Idle Sessions
---

<a id="idleness-checks"></a>

# Idle sessions

You can see when Backend.AI will terminate a session that runs too long or is hardly used, and act before it happens. Your administrator decides which checks apply and sets their limits.

When a session ends, files outside your [mounted folders](sessions_all.md#data-and-storage) are deleted.

## See when your session will end

1. On the [Sessions page](session_page.md#session-page), click the name of a running session.
2. Look at **Reclamation Status**. It lists the checks that apply to the session, each with the time left. If no check has a time left, the row is not shown.

| Check | When the session is terminated | What you can do |
|---|---|---|
| **Max Session Lifetime** | It has existed for the set time, whatever it is doing. | Save your work and start a new session. |
| **Network Idle Timeout** | No data went between you and the session for the set time, even if a program is still running in it. | Use an app of the session, such as Jupyter or the terminal. |
| **Utilization Checker** | The average use of its resources stayed below the threshold. | Use the resources, or start a session with fewer of them. |

The time left for the first two checks is orange below 4 hours and red below 1 hour.

## How use of resources is measured

A new session has a **Grace Period**. The **Utilization Checker** does not terminate it during this time, even if it is idle.

After that, the checker looks at the average use over a recent period that your administrator sets. Using a GPU for a moment does not start a new grace period; only the average counts. Resources without a threshold are not checked.

**Checking reclamation status** appears instead of a time while the check is being made.

<a id="reclamation-status"></a>

## See how close a session is to the threshold

The **Reclamation Status** column of the session list shows one of three levels. A session without the **Utilization Checker**, or without a measurement yet, shows `-`.

| Level | Average use | With a threshold of 5% |
|---|---|---|
| **Safe** | 10 times the threshold or more | 50% or more |
| **Warning** | From 2 to 10 times the threshold | From 10% to 50% |
| **At risk** | Less than 2 times the threshold | Below 10% |

**At risk** is an early warning. The average can still be above the threshold, so you have time to act.

![](images/session_reclamation_status_column.webp)

To see each resource, hover over the information icon next to the level. For example, `(current 12% | threshold 5%)` means that the average use is 12% and the session can be terminated below 5%. The first sentence tells you whether one resource below its threshold is enough, or whether all of them must be.

![=649px](images/session_reclamation_status_popover.webp)
