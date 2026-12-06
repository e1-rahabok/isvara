# MCP

- Address: `/mcp`
- For: Practitioner

## Purpose

Documents the MCP server so an AI assistant can use the Book.

## Sections, in order

1. The server address with a copy button, and a bridge for clients without remote servers.
2. The list of tools, each with its inputs, an example and what it returns.
3. Which tools cost a model call (only ask_isvara) and the limits.

## Actions of the visitor

- Copy the address or a config.
- Read a tool's example.

## Source of the content

Fixed text, kept in line with the server.

The words: still in the code of the page. They move to `build/website/wording/mcp.md` in their own pull request (R-WORDING-006).

## More detail

- [MCP requirements](../mcp.md)
