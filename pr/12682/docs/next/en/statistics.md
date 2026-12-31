---
navTitle: Statistics
---

# Statistics

You can see how many resources your sessions were given and how much of them they used. If they use much less than they get, you can start the next ones with less. Go by the highest use, not the average.

<a id="allocation-history"></a>

## See what your sessions were given

**Allocation History** shows the number of sessions and the CPU cores, memory and GPUs allocated to them. In **Period**, select **1 Day** or **1 Week**.

![](images/usage_panel.webp)

Each point is the total of the sessions that ran at that time. Only finished sessions are counted. With [fractional GPUs](resource_sharing.md#gpu-virtualization-and-fractional-gpu-allocation), the GPU number can differ from the number of physical GPUs.

<a id="user-session-history"></a>

## See what your sessions used

**User Session History** compares, for each resource, what all your sessions together had with what they used. For one session, see its [details](session_page.md#session-detail-panel).

- **capacity**: the amount allocated.
- **used**: the amount used.
- **Avg Used**, the red dashed line: the average use over the period. This line is not correct in **CPU Util**; look at the graph there.

At first you see today only. Select other dates at the upper left. If data is missing in a period of more than 30 days, select a shorter one: days with little use can be left out.

![](images/user_session_history.webp)

**CPU Util** counts each core as 100%, so four busy cores show 400%. **Net Rx** and **Net Tx** are the speed at which the containers receive and send data. Which other graphs you see depends on the resources of your system.

You can move the graphs and change their size by dragging.
