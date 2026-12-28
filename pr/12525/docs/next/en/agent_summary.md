---
navTitle: Agent Summary
---

# Agent Summary

You can see how much CPU, memory and accelerators are free on each agent before you start a session. An agent is a server that runs sessions.

The page is hidden by default. If **Agent Summary** is not in the sidebar, ask your administrator to turn off **Hide agents** in the [system settings](admin_system_settings.md#system-settings). If the page is there but the list stays empty, the server may hide agents from users: ask your administrator.

![](images/agent_summary.webp)

The list shows the agents you can use. Agents that only transfer files for the current project are left out. To see agents that were shut down, select **Terminated**. An agent that lost its connection is in neither list.

<a id="columns"></a>

## Find an agent with free resources

1. Look at **Allocation**. It shows how much of each resource is already allocated to sessions. The bar turns red above 80%, but you can still use what is left.
2. Check that **Schedulable** has a check mark. An agent without one takes no new sessions.
3. Note the **Resource Group** of the agent, and select it when you [start your session](sessions_all.md#start-a-new-session). If the launcher does not offer it, the group belongs to another of your projects: switch the project first. The scheduler chooses the agent in the group, so your session can run on another one.
