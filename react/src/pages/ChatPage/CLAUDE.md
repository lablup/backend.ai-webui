# ChatPage

- Route: `/project/:projectName/chat/:id?` (menu "Chat"), any logged-in project member. The admin menu's Chat (`admin-chat`) renders the same page at `/project/:projectName/admin/chat/:id?` for project admins and `/admin/chat/:id?` for superadmins; on `/admin/chat` there is no ambient project (ADR 0001).
- The route scope picks the deployments the select lists: the user's own in the URL project, every deployment of that project for project admins, every deployment of the domain on `/admin/chat` (ADR 0012).
- LLM chat against model-serving endpoints or AI agents, with chat history. The chat UI lives in `components/Chat/` and `hooks/useTokenizer`. What shared code also imports stays in `react/src/components/Chat/`: the message renderer, the chat model types, the deployment selects, the parameter sliders, and `CopyButton`, which `StartPage`'s notebook import uses.
- Page-only styles are in `ChatPage.css`.
