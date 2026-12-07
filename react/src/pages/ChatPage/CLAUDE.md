# ChatPage

- Route: `/project/:projectName/chat/:id?` (menu "Chat"), any logged-in project member. The admin menu's Chat (`admin-chat`) renders the same page at `/project/:projectName/admin/chat/:id?` for project admins and `/admin/chat/:id?` for superadmins; on `/admin/chat` there is no ambient project (ADR 0001).
- The route scope picks the deployments the select lists: the user's own in the URL project, every deployment of that project for project admins, every deployment of the domain on `/admin/chat` (ADR 0012).
- LLM chat against model-serving endpoints or AI agents, with chat history. The chat building blocks live in `react/src/components/Chat/`, and `StartPage`'s notebook import uses `Chat/CopyButton`.
- Page-only styles are in `ChatPage.css`.
