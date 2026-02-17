# Roadmap

Planned features for JustSend. Contributions welcome!

---

## 📎 Rich Email Composition

**Goal:** Upgrade the compose form to support more than plain text emails.

### Planned

- [ ] **File attachments** — Drag-and-drop or browse to attach files, stored temporarily and sent via nodemailer's `attachments` option
- [ ] **HTML email body** — Toggle between plain text and rich text/HTML editor
- [ ] **Markdown support** — Write in Markdown, auto-convert to styled HTML
- [ ] **Email templates** — Save and reuse frequently sent email formats
- [ ] **Multiple recipients** — CC and BCC fields with multi-email input

---

## 📨 Email Forwarding / Relay

**Goal:** Allow JustSend to receive and forward emails, acting as a lightweight mail relay.

### Planned

- [ ] **Inbound SMTP listener** — Accept incoming emails on a configurable port
- [ ] **Forwarding rules** — Route incoming emails to different destinations based on sender, subject, or recipient patterns
- [ ] **Inbox view** — Display received emails alongside sent emails
- [ ] **Reply functionality** — Reply directly to received or forwarded emails from the UI
- [ ] **Webhook integration** — Forward incoming emails as JSON payloads to external services

---

## 🔮 Future Ideas

- [ ] Contact book / address auto-complete
- [ ] Email scheduling (send later)
- [ ] Email read receipts / tracking
- [ ] API key auth for programmatic sending
- [ ] Multi-user support with role-based access
