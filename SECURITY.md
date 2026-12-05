# Security Policy

Isvara is the source of isvara.io, a reading site with an AI advisor, a health check and calculators. Security reports are handled on a best-effort basis by the maintainer.

## Reporting a vulnerability

Do not open a public issue with the details of a vulnerability.

- If the **Security** tab of this repository shows **Report a vulnerability**, use it. Private reporting is not switched on yet.
- Otherwise open an issue that says only "security contact requested", with no details. The maintainer replies with a private channel.

In your report, include:

- what you found, and the page, endpoint or file it is in
- the commit or the address it applies to
- how to reproduce it, and what an attacker gains

Do not include real credentials or customer data.

## Scope

In scope:

- The site and its endpoints under `build/website/app/`, including the chat endpoint, the MCP server at `/api/mcp` and the prompt-injection defence.
- The health check, which reads exports in the visitor's browser.
- The workflows in `.github/workflows/` and the Fleet Console in `build/your-own-vcenter/`.
- A secret, a credential or a private address committed to a file or to history.

Out of scope: vulnerabilities in Next.js, Vercel, the AI Gateway, the model providers or GitHub. Report those to their vendors.

## Response time

There is no guaranteed response time. A fix goes to `main` in a pull request.
