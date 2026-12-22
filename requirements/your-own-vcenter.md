# Requirements: Your own vCenter

A web application of its own that shows VMware administrators they can rebuild the vCenter screens and bend them to their own needs. isvara.io has two web applications: Your own vCenter, which mimics vCenter, and PCM, which mimics VCF Operations. Each runs by itself, and isvara.io hosts a copy of each and links to it. The goal is that VMware administrators learn vibe coding: they fork the source, change it with an AI assistant and deploy it in their own private cloud, so nothing is offered to install. Your own vCenter starts as a copy of the Fleet Console, the browser-only reconstruction of the vSphere Client with a Fleet level above vCenter ([build/your-own-vcenter/](../build/your-own-vcenter)). The author will change it many times later; each change is specified first, in these requirements. The design is DESIGN-35 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md), and the scope is SCOPE-20 in its [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md). Every requirement here belongs to milestone M9 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

The demo does not overlap PCM's demo: PCM mimics VCF Operations; this demo mimics vCenter. The application does not wait for the switch-over of isvara.io (M7): only the site's menu entry that links to it does (R-VCENTER-013).

### R-VCENTER-001 Your own vCenter is an application of its own, with a hosted copy on isvara.io

Why: a vCenter-like screen with a Fleet level above vCenter shows a visitor in seconds that the screens are theirs to rebuild; an application that runs by itself can also be forked and deployed on premises, next to the vCenters it imitates, and does not wait for the site that hosts a copy of it.

Source: the author, 2026-11-29 ("Call the demo 'Your own vCenter'"); the author, 2026-12-01 ("Your own vCenter should open a website by itself because it is a standalone application. It is a website to be deployed on-premise. Isvara.io has two web applications. The first one is your vCenter. The second one is PCM"); SCOPE-20; DESIGN-35.

- Given the application, built as R-VCENTER-009 says
- When a visitor opens its `index.html` from any web server, with no other part of isvara.io running
- Then the application opens with no sign-in and is titled "Your own vCenter"
- And isvara.io hosts the same files at `/applications/your-own-vcenter`, under the header's Applications entry, and the page of R-SITE-021 lists them beside PCM
- And the old address `/fleet` and the old files under `/fleet-console/` still answer 404 (R-TOOL-007), so no old link reaches the application by accident

Test scenarios:
- T-VCENTER-001a (anywhere, page test): the built folder, served by a plain static file server with nothing else running, answers 200 with the title "Your own vCenter"; the same files at `/applications/your-own-vcenter` on the preview answer 200; the Applications page lists the page and the tools index does not; `/fleet` and `/fleet-console/index.html` answer 404.

### R-VCENTER-002 The demo starts as a copy of the Fleet Console's features

Why: the author will change many things, so the demo starts from everything the Fleet Console does today, and each later change is a change to a known base.

Source: the author, 2026-11-29 ("Copy the existing features, as I will make many changes"); DESIGN-35.

- Given the Fleet Console's current features
- When the page is shown
- Then it holds a reconstruction of the vSphere Client with a Fleet level above the vCenters in the inventory tree
- And the Fleet level has the tabs Overview, Executive, Estate Map, Posture, Capacity, VCF Readiness, Workloads, Insights, Plan and Exports
- And each vCenter, cluster and host opens its own summary page, as in the Fleet Console
- And a sample fleet of synthetic vCenters is loaded when the page opens
- And a visitor can drop RVTools exports on the page to add vCenters, read in the browser (R-VCENTER-004)
- And this milestone adds no feature the Fleet Console lacks and removes none, except what R-VCENTER-005 removes

Test scenarios:
- T-VCENTER-002a (anywhere, page test, automated by `build/your-own-vcenter/tests/smoke.py`, to extend: today the test opens the ten tabs and sample object pages but does not check the Fleet node's place in the tree; the build adds that check): in the sample-loaded page, the inventory tree holds a Fleet node before the first sample vCenter in tree order; each of the ten Fleet tabs opens with no page error; a host's summary page opens with no page error. A page whose tree lacks the Fleet node, or whose tab throws, fails.
- T-VCENTER-002b (anywhere, page test): dropping the sample RVTools export adds one vCenter to the inventory.

### R-VCENTER-003 The page says what it is for and that its data is a sample

Why: the demo's point is that administrators can build this themselves; a visitor who takes it for a product, or its sample for a real estate, draws the wrong conclusion (PRINCIPLE-2).

Source: the author, 2026-11-29 ("This demo opens the eyes of many VMware Admins that they can reverse engineer vCenter UI, and hence customize to meet their unique requirements"); PRINCIPLE-2.

- Given the page
- When it is shown
- Then a strip above the console says in one or two sentences that this is a reconstruction of the vCenter screens, with a Fleet level above vCenter, built to show that an administrator can rebuild and bend these screens to their own needs
- And the strip says that every object shown is a sample unless the visitor dropped their own files
- And each sample vCenter, host and VM is marked `sample` in the console, as in the Fleet Console

Test scenarios:
- T-VCENTER-003a (anywhere, page test): the strip is present above the console; every sample vCenter in the inventory carries the mark `sample`.

### R-VCENTER-004 The data is synthetic and nothing leaves the browser

Why: administrators will drop files from real estates on the page; a demo that stored or sent them would break PRINCIPLE-3, and a demo with a way to enter a real vCenter would invite credentials into a public page.

Source: PRINCIPLE-3 (the customer's data stays with the customer; visitors remove their own IP addresses and host names before uploading); DESIGN-13 (what the site keeps); DESIGN-35; the Fleet Console's own rule that exports never leave the machine ([build/your-own-vcenter/CLAUDE.md](../build/your-own-vcenter/CLAUDE.md)).

- Given the page, with its sample fleet or with a file the visitor dropped
- When the page is used
- Then the sample fleet is generated from invented names and values, and holds no real customer, host name or address
- And a dropped file is read in the visitor's browser and is sent nowhere: no request carries any part of it, and the site stores none of it
- And the page has no field for a vCenter address, a user name or a password, and makes no call to a vCenter
- And the page runs no script from a third party: the workbook reader is served by the application itself
- And the dropzone tells the visitor to remove IP addresses and host names from a file before dropping it

Test scenarios:
- T-VCENTER-004a (anywhere, page test): with a file dropped, a recording of every request the page makes holds no request whose body or address carries a cell of that file.
- T-VCENTER-004b (anywhere, automated by the build): the page and its scripts load nothing from another origin; the page holds no input of type password and no field named for a vCenter address.
- T-VCENTER-004c (anywhere, automated by the workspace's lab-address and secret checks): the sample data and the page hold no lab address and no secret.

### R-VCENTER-005 The demo makes no claim in the guide's name

Why: the Fleet Console's own rules hold numbers of their own, which the author dropped from the guide for that reason (Q-WS-107, DESIGN-2); a demo of what an administrator can build may keep them as examples, but must not present them as Agent E2's knowledge. The Fleet Console also carries a button of the retired AskIO.

Source: SCOPE-9 (the Fleet Console hidden until its checks come from the catalog); Q-WS-107 (its own 56 rules go from the guide); the author, 2026-11-29 (the copy still shows the old "Ask iO" button, which is retired); PRINCIPLE-5.

- Given the copy of the Fleet Console
- When it is built into the page
- Then the category "From the Isvara guide", the link that runs the site's health check engine inside the console, and every link from the console to a guide chapter are left out
- And each finding or rule the console shows is marked "Example rule of this demo, not Agent E2's knowledge", with no guide score, band or citation
- And no Ask button or Ask box appears in the console, and no text on the page or in its files uses the name AskIO, in any spelling
- And the page does not appear in the MCP server's tools, and `fleet_view` stays hidden (R-TOOL-007)

Test scenarios:
- T-VCENTER-005a (anywhere, page test): the console holds no category "From the Isvara guide"; every finding carries the example mark.
- T-VCENTER-005b (anywhere, automated by the build): no file of the page or of `build/your-own-vcenter/` contains "AskIO", "Ask iO" or "iO" as a button label; the MCP tool list does not name the page.

### R-VCENTER-006 The page is for a desktop screen

Why: the console is a dense desktop interface, and no desktop feature is squeezed onto a phone.

Source: PRINCIPLE-8 (isvara.io is built for the desktop; the phone invites); the Fleet Console as it is.

- Given a viewer narrower than 1,000 pixels
- When the page is opened
- Then it shows the strip of R-VCENTER-003 and an invitation to open the page on a desktop, and not the console
- And at 1,000 pixels and wider it shows the console

Test scenarios:
- T-VCENTER-006a (anywhere, page test): at 375 pixels the page shows the invitation and no inventory tree; at 1,300 pixels it shows the tree.

### R-VCENTER-007 The other pages stay as they are

Why: the health check does not follow the SP5 Framework's best practice, and the author is undecided on its future, so release 1.0 keeps it unchanged and this demo must not alter or replace it.

Source: SCOPE-20; the author, 2026-11-29 ("The current demo (Health Check) remains as they are, as I'm unsure what to do with this... for Release 1.0, keep them as they are"); R-TOOL-006; R-TOOL-007.

- Given the rebuilt site with this page added
- When the health check, `/health-check`, is used
- Then it behaves as R-TOOL-006 says, with no link to Your own vCenter on its landing or result pages
- And `/estate` still redirects to `/health-check`, and `/fleet` still answers 404
- And the page's code shares no module with the health check's engine

Test scenarios:
- T-VCENTER-007a (anywhere, page test): the health check's pages hold no link to `/applications/your-own-vcenter`; `/estate` redirects to `/health-check`; `/fleet` answers 404.
- T-VCENTER-007b (anywhere, automated by the build): no file of the page imports from `build/website/site-logic/health-check/`.

### R-VCENTER-008 The hosted copy reaches the live site only after the author's review

Why: isvara.io is visible to the world, and a page added without a side-by-side look shows its gaps to every visitor (CONSTRAINT-10). A copy that a customer runs on premises reaches no visitor of isvara.io, so only the hosted copy waits.

Source: CONSTRAINT-10; DESIGN-29 (the parallel site, then the pull request into the original); the author, 2026-11-29 (the parallel-site process applies).

Status: since 2026-12-08 the project `isvara-next` serves isvara.io, so a merge to `main` reaches isvara.io, and the parallel site and isvara.io are one production deployment (CLAUDE-PROJECT.md, section Deploy). A page that waits for the author's review waits on its pull request's Vercel preview address, as the author ruled on 2026-12-22 ("you decide. what is important is you actually show me the link so it can be reviewed. Without seeing the page I cannot review.", [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-review-on-preview-link.md)). The steps below are the rule for this page as it now stands.

- Given a change that adds or alters the application
- When its pull request is open
- Then the hosted copy shows in the pull request's preview on `isvara-next`, not indexed (R-DEPLOY-002), and opens with no sign-in
- And the request for the author's review carries the preview address of the page, working, with what to look at; Claude opens it first and sees it answer
- And the pull request waits for the author's go after the author has looked at the page on that address, and merges only then
- And the live site's sitemap and `llms.txt` list the page only from that merge
- And from that merge the hosted copy at `/applications/your-own-vcenter` is indexable, with its own title, description of 25 to 160 characters and canonical address, because a VMware administrator looks for it by search; the folder a customer builds and serves on premises carries `noindex`, so a customer's internal copy never reaches a search engine

Test scenarios:
- T-VCENTER-008a (anywhere, automated by `curl`): on the pull request's preview, `/applications/your-own-vcenter` answers 200 with the noindex header of R-DEPLOY-002.
- T-VCENTER-008c (anywhere, automated by the build, to write): the build for the hosted copy emits no `noindex` and sets a title, a description of 25 to 160 characters and a canonical address; the default build for a customer's server emits `noindex`. A hosted build that carries `noindex` fails.
- T-VCENTER-008b (anywhere, manual, by the author): the author opens the hosted copy on the pull request's preview address and says go before the pull request merges.
- T-VCENTER-008d (anywhere, manual by QA, each time a review is requested): the request holds the preview address of each page; QA opens it with no sign-in and sees HTTP 200 and the page.

### R-VCENTER-009 The application builds, tests and runs without the rest of isvara

Why: an application that needs the site's code, its build or its servers cannot run by itself, so it could not be deployed on premises, and its changes would wait for the site's. A fork of the isvara repository carries the application with the rest of the source.

Source: the author, 2026-12-01 ("standalone application"); DESIGN-35.

- Given a clone of the repository with nothing built
- When `python3 build/your-own-vcenter/build/build.py` runs, then `python3 build/your-own-vcenter/tests/smoke.py`
- Then the build writes the application's static files to one folder, and the test opens them from a plain static file server and passes
- And neither command needs Node, the site's packages, a network or a key
- And the build takes the workbook reader from `build/your-own-vcenter/vendor/`: the patched SheetJS 0.20.3 (the console's older notes name 0.18.5, which is abandoned with known vulnerabilities), copied there once from the site's vendored release, and the Figtree font from the same folder, so the default build loads nothing from cdnjs or Google Fonts
- And no file of the application imports from `build/website/`, and no file of `build/website/` is read by the build, except the copy step that places the built folder in `build/website/public/` (R-VCENTER-013)

Test scenarios:
- T-VCENTER-009a (anywhere, automated by the build): the two commands pass in a clean container with no `node_modules` and with the network blocked.
- T-VCENTER-009b (anywhere, automated by the build): a search of `build/your-own-vcenter/` finds no path into `build/website/`.
- T-VCENTER-009c (anywhere, automated by the build): the built folder holds SheetJS 0.20.3 and the font file, and no file of it names cdnjs.cloudflare.com or fonts.googleapis.com.

### R-VCENTER-010 The application is a folder of static files that any web server serves

Why: an administrator deploys what they built by copying a folder to a web server they already run; a database, a runtime or a service to maintain would turn a learning project into an operations burden.

Source: the author, 2026-12-01 ("a website to be deployed on-premise"); DESIGN-35.

- Given the built folder
- When it is copied to any web server that serves static files, under any path
- Then it works with no database, no server code, no sign-in of its own and no outbound internet
- And the folder holds the page, its script and style, the workbook reader that R-VCENTER-004 names, the sample data and a short `README.md` of the steps to serve it: copy, serve, open
- And every address inside it is relative, so it works at `/`, at `/applications/your-own-vcenter/` and at any path an on-premises server chooses

Test scenarios:
- T-VCENTER-010a (anywhere, page test): the built folder, served at the root and at `/some/deep/path/`, opens, loads the sample fleet and opens a host's summary page, with no failed request.

### R-VCENTER-011 The application is shared as source to fork, never as an installer

Why: the goal is that VMware administrators learn vibe coding; an installer or a zip hides the source and teaches nothing, while a fork they build, change with an AI assistant and deploy themselves is the lesson.

Source: the author, 2026-12-01 ("The goal is to encourage VMware admin to learn vibe coding. So they should not be downloading an installer of any application. Instead, they should fork the repository source code and download to their private cloud."); DESIGN-35.

- Given the application's source, the folder `build/your-own-vcenter/` of the isvara repository, which is public once the repository is public (R-VCENTER-014)
- When an administrator opens that folder
- Then it holds the source, the build script, the tests and the sample data of the application, and its own `README.md`; the administrator forks the isvara repository and uses that folder
- And its `README.md` has four sections: Fork and build (fork the isvara repository, clone it, go to `build/your-own-vcenter/`, run the build command, find the folder), Deploy in your private cloud (copy the folder to any web server, with the sample nginx configuration of R-VCENTER-012), Change it with an AI assistant (one worked change, such as a new column in a host list, with the test command that proves it), and Take updates (add the original isvara repository as `upstream`, fetch, merge into the fork, rebuild and rerun the tests, and what to do with a conflict)
- And no release asset, installer, zip, package or binary is published for it, and the hosted copy and the page on isvara.io link to the folder and its README in the isvara repository, never to a download
- And the About dialog shows the build date and the source commit, so an administrator sees which upstream commit their fork is based on
- And the visitor's settings, tags and plan, kept in the browser's local storage, survive a new build (R-VCENTER-004)
- And no separate repository, mirror, publishing workflow or token exists for it: the source is the isvara repository (DESIGN-35)

Test scenarios:
- T-VCENTER-011a (anywhere, automated by the build): from a clean clone of the isvara repository, in a container with no network, the README's build command produces the folder, and the README's test command passes.
- T-VCENTER-011b (anywhere, automated by `gh api`): the isvara repository has no release asset for the application and publishes no package of it; no file of isvara.io or of the hosted page names a download of the application.
- T-VCENTER-011c (anywhere, automated by the build): a test fork of the isvara repository takes a later upstream commit by the README's `upstream` steps, then builds and passes the tests.
- T-VCENTER-011d (anywhere, automated by the build): the About dialog's source commit equals the commit the build ran from.
- T-VCENTER-011e (anywhere, page test): settings saved in the page under one build are still there under a newer build.
- T-VCENTER-011g (anywhere, automated by the build): no workflow, repository name or secret of isvara names a mirror of the application (`your-own-vcenter` repository, `publish-your-own-vcenter.yml`, `YOUR_OWN_VCENTER_TOKEN`).
- T-VCENTER-011f (anywhere, manual by QA with a fresh reader, once when the README is written): a reader who has not seen the repository follows only the README, with an AI assistant, to make the worked change and deploy the folder to a static web server; the report names each step where they stopped, and a step that needs knowledge the README lacks is a failed row and sends the README back.

### R-VCENTER-012 The application works with the network cut and sends no request outside its own server

Why: the machines that reach a customer's vCenters often have no internet, and the customer's security team must be able to see that the page talks to no one else.

Source: PRINCIPLE-3; the author, 2026-12-01 ("deployed on-premise"); DESIGN-35.

- Given the application served from a server with the network blocked except that server, with no live connection set up (R-VCENTER-015)
- When a visitor uses every tab of the Fleet level and drops a file
- Then every feature of R-VCENTER-002 works, and no request leaves the server that served the page
- And the folder holds a sample server configuration for nginx with the headers Content-Security-Policy (script, font, image and connection sources limited to the page's own origin, with `blob:` for the parsing worker; style sources limited to the page's own origin, with inline style attributes allowed through `style-src-attr 'unsafe-inline'`, because they hold no code and reach no other server; no inline script), X-Content-Type-Options, Referrer-Policy and X-Frame-Options, and the page also works without it
- And the fonts and the workbook reader are served from the folder (R-VCENTER-009), not from a font service or a script host

Test scenarios:
- T-VCENTER-012a (anywhere, page test): with every request to another origin blocked and failing, the ten Fleet tabs open and a dropped file adds a vCenter.
- T-VCENTER-012b (anywhere, page test): with the sample nginx configuration applied, the console loads with no policy violation in the browser's console.
- T-VCENTER-012c (anywhere, page test, to write): with the same configuration, a script tag added to the page that points to another origin, and an inline script, are each blocked, and an inline style attribute still applies. This scenario fails when the reason on the Why line is not met: a policy that let scripts run from elsewhere would pass 012b.

### R-VCENTER-013 Isvara.io hosts a copy and links to it, and only the menu entry waits for the switch-over

Why: the application's value does not depend on the site's rebuild, but a visitor reaches it through the site's menu, and the menu is built in M7; splitting them lets the application be built and reviewed while the site is still being rebuilt.

Source: the author, 2026-12-01 ("Why does milestone 9 need milestone 7?"); R-SITE-001; DESIGN-35.

- Given the application is built
- When the site is built
- Then the site's build copies the built folder to `build/website/public/applications/your-own-vcenter/` and the page `/applications/your-own-vcenter` shows the application with a link to the application's folder and README in the isvara repository (R-VCENTER-011), and the application reads nothing of the site
- And the strip of R-VCENTER-003 is part of the application, so an on-premises copy carries it too
- And the page of R-SITE-021 shows the Your own vCenter card, and the Applications entry of the header lists it, from the day the hosted copy is on the live site; before that day the page and the entry show PCM alone, so no link reaches a page that is not there
- And a change to the application never requires a change to the site's code, other than the menu entry and the copy step

Test scenarios:
- T-VCENTER-013a (anywhere, page test): on the parallel site the Applications entry and the page `/applications` list Your own vCenter and its link opens the hosted copy; on a build without the folder neither lists it and no dead link exists.
- T-VCENTER-013b (anywhere, automated by the build): the site's build changes only the copied folder, the page and the menu entry when the application's folder changes.

### R-VCENTER-014 The source is public with the isvara repository, and carries no licence file

Why: the application is a folder of the isvara repository, so it is public when that repository is public; without a licence file others may view and fork a public repository on GitHub but have no right to run or copy it elsewhere, which deploying a fork in a private cloud is (RISK-2), so the application's README says so once.

Source: the author, 2026-12-01 ("Your feed center is part of Isvara repository. It is not a separate repository. Why can't you make the Isvara repository public without license? I've made the rest public without license"); CONSTRAINT-4 (no licence file in release 1.0); the author, 2026-12-01 (closed the question on the licences of the five repositories); RISK-2; R-WS-025; Q-WS-147.

- Given the isvara repository has passed its public-readiness audit (R-WS-025) and the author has said to make it public
- When it is public
- Then `build/your-own-vcenter/` is public with it, with no separate repository and no separate go
- And no `LICENSE` file is added (Q-WS-147)
- And the application's README states once, near the top, that the repository carries no licence file, by the author's decision: GitHub allows viewing and forking it, and the author has not granted the right to copy or run it elsewhere
- And until the repository is public, the hosted page links only to addresses that answer

Test scenarios:
- T-VCENTER-014a (anywhere, automated by the build): the README of `build/your-own-vcenter/` holds the sentence "This repository carries no licence file" once, and the repository holds no `LICENSE` file.
- T-VCENTER-014b (anywhere, page test): while the isvara repository is not public, the hosted page links to no address that answers 404.

### R-VCENTER-015 An on-premises copy of Your own vCenter can read a live vCenter, read only

Why: an administrator who has forked the application and deployed it in their private cloud wants to see their own vCenter in the screens they rebuilt, not only a sample fleet and RVTools files; until then the application calls no vCenter (R-VCENTER-012).

Source: the author, 2026-12-06 ("Which milestone adds a connection to a live vCenter for the Your vCenter application? Naturally this is only for the on premise deployment. If no milestone then add at the end"); DESIGN-35; the workspace's M10.

Milestone: M10.

- Given an on-premises copy of the application, with a live connection set up by its administrator
- When the administrator connects a vCenter with a read-only account
- Then the inventory tree and the summary pages show that vCenter's clusters, hosts and VMs, read from the vCenter
- And the application sends the vCenter no request that changes anything: it uses read calls only
- And the sample fleet and the dropped RVTools files keep working beside the connected vCenter
- And how the connection signs in, where its connector runs and whether it reads through VCF Operations stay open until the author answers the three questions of the workspace's open-questions list on them; this requirement is then completed, and no build starts before

Test scenarios:
- T-VCENTER-015a (anywhere, page test, to write after the questions are answered): against a fake vCenter that records every request, connecting adds its inventory to the tree, and no recorded request uses a method or call that changes state.
- T-VCENTER-015b (lab, to write): the same against a real vCenter of the lab with a read-only role, run in a lab session the author opens.

### R-VCENTER-016 The hosted copy never offers the live connection and the public site keeps no credential

Why: isvara.io is a public site; a login typed into it, or kept by it, would be a credential held on a stranger's behalf. The connection is for a copy inside the administrator's own network.

Source: the author, 2026-12-06 ("Naturally this is only for the on premise deployment"); PRINCIPLE-3; the brief's section Constraints.

Milestone: M10.

- Given the hosted copy at `/applications/your-own-vcenter` and an on-premises copy
- When a visitor opens the hosted copy
- Then it shows no control to connect a vCenter, and the live connection's code is not in the files the site serves
- And isvara.io's code, logs, browser storage and store hold no vCenter address, user name or password
- And the strip of R-VCENTER-003 on an on-premises copy that has a connection says that the copy reads a live vCenter and what it sends and to whom

Test scenarios:
- T-VCENTER-016a (anywhere, automated by the build): the files copied to `build/website/public/applications/your-own-vcenter/` hold no live-connection module and no connect control.
- T-VCENTER-016b (anywhere, page test): the hosted copy on the preview shows no connect control, and with every request to another origin blocked it still opens all ten tabs.

### R-VCENTER-017 The credential stays out of the repository, the browser's storage and every log

Why: a vCenter login with read rights still exposes a customer's whole estate; where it lives and how long it lives are the first things a security team asks.

Source: SCOPE-19 in the workspace's brief, which records that such a connection needs a requirement that keeps credentials out of the browser and uses a read-only account; PRINCIPLE-3.

Milestone: M10.

- Given a connected vCenter on an on-premises copy
- When the application runs, errors or is reloaded
- Then no user name or password is written to local storage, session storage, a cookie, a log line, a console message or a file of the repository
- And the connection checks the vCenter's certificate and shows the administrator the result (the way a failed check is accepted depends on the answers to the open questions on sign-in and on where the connector runs)
- And the application accepts a read-only account only; how it checks that depends on the same answers

Test scenarios:
- T-VCENTER-017a (anywhere, page test, to write after the questions are answered): with a fake vCenter, after connect, error and reload, a scan of storage, cookies, console output and the page's network log finds neither the user name nor the password.
- T-VCENTER-017b (anywhere, automated by the build): the secret check of the repository passes with a fixture login in the test setup, and a fixture that commits the login makes it fail.
- T-VCENTER-017c (lab, to write after the questions are answered): a login with a role that can change state is refused by the application.
