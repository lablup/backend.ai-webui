---
navTitle: Idle Sessions
---

<a id="idleness-checks"></a>

# Idle sessions

You can see when Backend.AI will terminate a session that runs too long or is hardly used, and act before it happens. Your administrator decides which checks apply and sets their limits.

When a session ends, files outside your [mounted folders](sessions_all.md#data-and-storage) are deleted.

## See when your session will end

1. On the [Sessions page](session_page.md#session-page), click the name of a running session.
2. Look at **Reclamation Status**. It shows the checks that apply to the session, and for the first two below also the time left until the session ends. If no check applies, the row is not shown.

The first two checks below are listed by name. The **Utilization Checker** is shown by its [level](#reclamation-status), such as **Safe**.

| Check | When the session is terminated | What you can do |
|---|---|---|
| **Max Session Lifetime** | It has been running for the set time, whatever it is doing. | Move the files you need to a [mounted folder](sessions_all.md#data-and-storage) and start a new session. |
| **Network Idle Timeout** | No app of the session was connected for the set time, even if a program is still running in it. Batch sessions are not checked. | Open an app of the session, such as Jupyter or the terminal, and keep it open. The connection is lost when you close the tab or your computer sleeps, so run long work as a batch session. |
| **Utilization Checker** | The average use of its resources stayed below the threshold. | Use the resources. Or move the files you need to a mounted folder and start a session with fewer resources. |

If the session has no mounted folder, download the files to your computer, for example from the file list of Jupyter. You cannot add a folder to a running session.

The time left for **Max Session Lifetime** and **Network Idle Timeout** is orange below 4 hours and red below 1 hour. To get a notification 30 and 10 minutes before your own session ends, turn on the [session monitor](header.md#session-monitor), open its settings and select **Nearest idle termination, with alerts**. The notification comes only while the WebUI is open. There is none for the **Utilization Checker**.

## How resource use is measured

A new session has a **Grace Period**, and you see how much of it is left. The **Utilization Checker** does not terminate it during this time, even if it is idle.

After that, the checker looks at the average use over a recent period. Your administrator sets how long it is and can tell you. Using a GPU for a moment does not start a new grace period; only the average counts. Resources without a threshold, or that the session does not have, are not checked.

This check has no countdown after the grace period. You see **Checking reclamation status** as long as the session runs, and the [level](#reclamation-status) tells you how safe it is.

<a id="reclamation-status"></a>

## See how close a session is to the threshold

The **Reclamation Status** column of the session list shows one of three levels. A session without the **Utilization Checker**, or without a measurement yet, shows `-`.

| Level | Average use | With a threshold of 5% |
|---|---|---|
| **Safe** | 10 times the threshold or more | 50% or more |
| **Warning** | From 2 to 10 times the threshold | From 10% to 50% |
| **At risk** | Less than 2 times the threshold | Below 10% |

**At risk** means that the average is close to the threshold or already below it. Act at once: the session can be terminated soon.

![](images/session_reclamation_status_column.webp)

To see each resource, hover over the information icon next to the level. For example, `(current 12% | threshold 5%)` means that the average use is 12% and the session can be terminated below 5%. The first sentence tells you whether one resource below its threshold is enough, or whether all of them must be.

![=649px](images/session_reclamation_status_popover.webp)
