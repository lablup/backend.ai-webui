# ChatPage

- Route: `/project/:projectName/chat/:id?` (menu "Chat"), any logged-in project member.
- Also mounted at `/project/:projectName/admin/chat/:id?` (project admins) and `/admin/chat/:id?` (admin console). The project comes from the URL; the route scope picks the deployments the select lists: the user's own in the project, every deployment of the project, every deployment of the domain.
- LLM chat against model-serving endpoints or AI agents, with chat history. The chat building blocks live in `react/src/components/Chat/`, and `StartPage`'s notebook import uses `Chat/CopyButton`.
- Page-only styles are in `ChatPage.css`.
