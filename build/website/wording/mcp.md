# MCP server

Address: `/mcp`. This file holds the words of the MCP page: its title, its sections, its steps and its buttons. The list of what the server offers (names, inputs, example calls and samples) is in the server's own list and is not here. Change the text under a heading. Keep each heading, and keep any word in braces: the site fills it in.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
MCP server

## browser-description
<!-- Shown: the short description that search results show under the title -->
Isvara as an MCP server: ask_isvara for cited answers, ops_score for one signal, and health_check to score live VCF Operations counters, from any MCP client.

## breadcrumb-home
<!-- Shown: not on the page: the name of the first step of the page's path, in the data that search engines read -->
Home

## breadcrumb-page
<!-- Shown: not on the page: the name of the last step of the page's path, in the data that search engines read -->
MCP

## api-name
<!-- Shown: not on the page: the name of the server in the data that search engines read -->
Isvara MCP server

## api-description
<!-- Shown: not on the page: the description of the server in the data that search engines read -->
A Model Context Protocol server exposing Isvara’s private-cloud question answering (ask_isvara), the operations score (ops_score) and the estate health check on live VCF Operations counters (health_check), plus the field guide as resources, over Streamable HTTP at /api/mcp.

## kicker
<!-- Shown: the small line above the title -->
Model Context Protocol

## title
<!-- Shown: the big title at the top of the page -->
Isvara, in your agent.

## intro
<!-- Shown: the paragraph under the title -->
Add one URL and any MCP client can ask, run the health check on live counters and read the guide.

## connector-label
<!-- Shown: the line above the address of the server -->
Add as a custom connector in Claude, or in any MCP client

## copy
<!-- Shown: the button that copies a command, an address or a prompt -->
Copy

## copied
<!-- Shown: the same button for a moment after it copied -->
Copied ✓

## copy-config
<!-- Shown: the button that copies the Claude Desktop settings -->
Copy config

## bridge-summary
<!-- Shown: the line that opens the help for a client that cannot use remote servers -->
Client without remote servers?

## bridge-text
<!-- Shown: the line above the bridge command -->
Bridge it locally with mcp-remote:

## offers-heading
<!-- Shown: the heading of the list of what the server offers -->
What the server offers.

## offers-model
<!-- Shown: the first paragraph under that heading; keep {tool}, the name of the one tool that calls a model -->
Only {tool} calls a model, and it is the only one that can take minutes. Every other entry reads the Book or does plain maths, at no model cost. The server keeps only how many times each tool was called, and nothing a caller sends.

## offers-terms
<!-- Shown: the second paragraph under that heading; keep {example}, an example of a section ID -->
Agent E2 answers the questions asked on this site. Its knowledge is a set of notes, called knowledge files, that are written for an AI model to read. A section ID is the address of a section of the Book without the site name, such as {example}. An input marked optional can be left out.

## kind-template
<!-- Shown: the type of an entry in the list of what the server offers, when it is a resource template -->
resource template

## uses-model
<!-- Shown: the end of the type line of an entry that calls a model, after the type -->
uses a model

## no-model
<!-- Shown: the end of the type line of an entry that calls no model, after the type -->
no model

## inputs
<!-- Shown: the line of inputs of an entry; keep {inputs} -->
Inputs: {inputs}.

## optional
<!-- Shown: a marker after an input that can be left out; keep {name} -->
{name} (optional)

## vcf-heading
<!-- Shown: the heading of the section on connecting VCF Operations -->
Connect VCF Operations.

## step-1
<!-- Shown: the first of three cards under that heading -->
Add Isvara to your agent with the URL above.

## step-2
<!-- Shown: the second card; keep {link}, the name of the community server, which the site makes a link -->
Add a VCF Operations MCP server to the same agent, such as the community {link} (not a Broadcom product).

## step-2-link
<!-- Shown: the name of the community server in the second card, a link -->
VMware-Aria

## step-3
<!-- Shown: the third card; keep {prompt}, the prompt to paste -->
Ask it: “{prompt}”

## ask-vcf
<!-- Shown: the prompt to paste into the agent, in the third card and in the last setup step -->
Read CPU ready, memory contention, disk latency and transmit dropped packets for every VM over the last 30 days from VCF Operations, take the 99th percentile of each VM's 5-minute values, and run the Isvara health check on them.

## ask-fleet
<!-- Shown: the second prompt in the last setup step, for the whole estate -->
Read every vCenter, cluster, host, VM and datastore from VCF Operations, with the four counters for each VM (the 99th percentile of its 5-minute values over the last 30 days), and open them in the Isvara fleet view.

## setup-summary
<!-- Shown: the line that opens the step-by-step setup -->
Step-by-step setup

## setup-1-title
<!-- Shown: the title of the first setup step -->
Install the VCF Operations connector

## setup-1-how
<!-- Shown: the line under that title; keep {uv}, the name of the tool, which the site makes a link -->
On a machine that can reach VCF Operations. It needs {uv}.

## setup-2-title
<!-- Shown: the title of the second setup step -->
Give it your login

## setup-2-how
<!-- Shown: the line under that title; keep {path}, the name of the settings file -->
Save this as {path}, with your VCF Operations address and a read-only user:

## setup-2-password
<!-- Shown: the line above the password setting; keep {path} -->
Put the password in {path}:

## setup-2-doctor
<!-- Shown: the line after the password setting; keep {command} -->
Then run {command} to check it connects.

## setup-3-title
<!-- Shown: the title of the third setup step -->
Add both servers to your agent

## setup-3-how
<!-- Shown: the line under that title -->
In Claude Code, run:

## setup-3-desktop
<!-- Shown: the line after the Claude Code commands; keep {file}, the name of the settings file -->
In Claude Desktop, put both in {file} instead

## setup-3-restart
<!-- Shown: the line after that -->
Restart the agent.

## setup-4-title
<!-- Shown: the title of the fourth setup step -->
Ask it

## setup-4-how
<!-- Shown: the line under that title -->
Paste this, then open the link it returns to see every cluster scored:

## setup-4-fleet
<!-- Shown: the line above the second prompt -->
Or, for the whole estate in Fleet Console, every vCenter as if from RVTools:

## no-agent
<!-- Shown: the note under the steps; keep {link}, the name of the health check, which the site makes a link -->
No agent? Export the four counters per VM (each one’s 99th percentile over the last month) from a VCF Operations list view as CSV and drop it on the {link}.

## no-agent-link
<!-- Shown: the name of the health check in that note, a link -->
health check

## credentials
<!-- Shown: the note under the section -->
Your credentials stay with your agent. Isvara only sees the counters and stores nothing.
