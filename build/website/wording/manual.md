# The manual

Address: `/manual`. This file holds the words of the manual page. The entries marked "Long text." are written in Markdown: a blank line starts a paragraph, `**bold**`, `*italic*`, `` `code` ``, `[words](address)` for a link, `- ` for a bullet, `1. ` for a numbered step, and a block between three backticks for a command. Keep each heading. Do not write HTML. The headings of the sections and the places the links on the page jump to are kept by the site, so a link such as `[Basic Deployment](#basic-deployment)` keeps working. In the entry `what-you-build`, keep the word {demo}: the site fills it with a sentence about the hosted copy when the site has an address for it.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Manual: build your own private cloud on premises

## browser-description
<!-- Shown: the short description that search results show under the title -->
A step-by-step guide for a VMware administrator: Basic Deployment installs just the pak; Full Deployment adds a local Git server (Gitea), a Linux VM with Private Cloud Manager and Agent E2, and a local model.

## breadcrumb-home
<!-- Shown: the first step of the page's trail in search results -->
Home

## breadcrumb-page
<!-- Shown: the second step of the page's trail in search results -->
Manual

## kicker
<!-- Shown: the small word above the title -->
Manual

## title
<!-- Shown: the big title at the top of the page -->
Build your private cloud on premises

## intro
<!-- Shown: the paragraph under the title -->
A step-by-step guide for a VMware administrator. Basic Deployment installs one file in VCF Operations. Full Deployment brings everything onto your own site: a Git server, a Linux virtual machine (VM) with Private Cloud Manager and Agent E2, and a language model that runs on your own graphics processing unit (GPU).

## what-you-build-heading
<!-- Shown: the first heading under the introduction -->
What you build

## what-you-build
<!-- Shown: Long text. the list of the three parts, under the first heading; {demo} is a sentence about the hosted copy of Private Cloud Manager, filled in only when the site has an address for it -->
- **The VCF vCommunity Adapter** is a management pack for VMware Cloud Foundation (VCF) Operations. It computes key performance indicators (KPIs) inside VCF Operations and publishes them under the key prefix `vCommunity|`. It is one file, a pak.
- **Private Cloud Manager** is a web application for operations roles. The prototype runs on synthetic data and connects to neither vCenter nor VCF Operations.{demo}
- **Agent E2** holds the knowledge base and the agent that answers private cloud operations questions in depth. Private Cloud Manager asks it to explain the scores it shows. It needs a language model, and in Full Deployment that model runs on your site.

## demo-sentence
<!-- Shown: the sentence about the hosted copy of Private Cloud Manager, at the end of the second item above; {label} is the name of the link and {href} its address -->
Its hosted copy is at [{label}]({href}).

## on-this-page
<!-- Shown: Long text. the list of what the page holds, with a link to each part -->
On this page:

- [Basic Deployment](#basic-deployment): just the pak.
- [Full Deployment](#full-deployment), in order:
  1. [Set up a local Git server with Gitea](#full-gitea)
  2. [Copy the repositories into Gitea](#full-copy)
  3. [Install Private Cloud Manager on a Linux VM](#full-pcm)
  4. [Choose and serve a local model](#full-model)
  5. [Install Agent E2 and point it at the model](#full-agent)
  6. [Install the adapter in VCF Operations](#full-adapter)
  7. [Check the whole](#full-check)
  8. [The guide of each repository](#full-guides)

## basic-heading
<!-- Shown: the heading of Basic Deployment -->
Basic Deployment

## basic-intro
<!-- Shown: Long text. the paragraph under that heading -->
This deployment is just the pak, the package file of a management pack (PAK). You install one file in VCF Operations. You need no Git server, no GitHub repository, no Linux VM, no Private Cloud Manager and no Agent E2. The metrics, KPIs, properties, dashboards, reports and alerts then run in your own VCF Operations.

## basic-before-heading
<!-- Shown: the heading "Before you start" of Basic Deployment -->
Before you start

## basic-before
<!-- Shown: Long text. what you need before Basic Deployment -->
- VCF Operations 8.18 or later, and vCenter Server 8 or later, including VCF 9.x.
- A VCF Operations Cloud Proxy that can reach the vCenter Server.
- Each Cloud Proxy can reach the container registry `ghcr.io` over an encrypted connection (HTTPS). If it cannot, follow the [dark site installation](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/installation-guide/dark-site.md) to use a private registry.
- A vCenter account with the Read-only role, with Propagate to children selected, and the `Host.Configuration.ImageConfiguration` privilege. [System requirements](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/installation-guide/system-requirements.md) lists the rest.

## basic-end-heading
<!-- Shown: the heading "What you have at the end" of Basic Deployment -->
What you have at the end

## basic-end
<!-- Shown: Long text. what you have when Basic Deployment is done -->
VCF vCommunity Adapter is on the Repository tab of VCF Operations, and each adapter instance collects data from its vCenter.

## basic-steps-heading
<!-- Shown: the heading "Steps" of Basic Deployment -->
Steps

## basic-steps
<!-- Shown: Long text. the six steps of Basic Deployment -->
1. **Get the pak.** Download `vCommunity_<version>.pak` from the [Releases page](https://github.com/e1-rahabok/PCM-Adapter/releases) of the adapter. You clone nothing. *Check: the file name holds a version number.*
2. **Allow unsigned paks, once for each VCF Operations instance.** The pak is not signed by VMware or Broadcom. Open `https://<VCF_Ops>/admin`, go to Administrator Settings, then Security Settings, and turn on Activate Unsigned PAK Installation. *Check: the installation wizard in the next step shows the checkbox "Ignore the PAK file signature checking".*
3. **Install the pak.** Go to Administration, Integrations, Repository and click Add. Browse to the pak and select "Ignore the PAK file signature checking". Upload, click Next, accept the End User License Agreement, click Next, then Finish. *Check: VCF vCommunity Adapter is listed on the Repository tab.*
4. **Set the policy before you create an instance.** Some host network metrics the adapter reads are off by default in VCF Operations, so features that use them show no data. Follow [Policy](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/configuration-guide/policy.md): under Administration, Configurations, Policy Definition, edit the policy that applies to your ESXi hosts, activate the metrics the guide lists under Host System, Network, and save. *Check: the metrics have data from the next collection cycle.*
5. **Create an adapter instance for each vCenter.** Installing the pak does not start collection. Follow [Adapter Instance](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/configuration-guide/adapter-instance.md). *Check: under Administration, Integrations, Accounts, the instance shows Collecting after about 5 minutes, and its tooltip says "Status: Data receiving".*
6. **After each upgrade, restart collection.** An instance can stop collecting after an upgrade. Stop it and start it again, as the [installation guide](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/installation-guide/installation.md) describes under "After an Upgrade: Restart Collection".

## full-heading
<!-- Shown: the heading of Full Deployment -->
Full Deployment

## full-intro
<!-- Shown: Long text. the paragraph under that heading -->
Full Deployment adds Private Cloud Manager and Agent E2 on a Linux VM, with every repository read from a Git server you run, and a language model on your own GPU. Step 6 installs the adapter in VCF Operations.

## full-before-heading
<!-- Shown: the heading "Before you start" of Full Deployment -->
Before you start

## full-before
<!-- Shown: Long text. what you need before Full Deployment -->
- **A host for Gitea** with Docker Engine and the Docker Compose plugin. [Install them as Docker describes](https://docs.docker.com/engine/install/).
- **A Linux VM** with systemd, Python 3.9 or later, PyYAML and git, plus nginx for HTTPS, and a certificate and key for it.
- **A GPU server for the model.** The three models below fit one 48 GB GPU, at 4-bit or 8-bit precision, with room for the context the model reads ([models.md](https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/models.md), section 3).
- **Internet access once**, for the first copy of each repository from GitHub, and to download the model weights.
- **The author's written permission** to copy the repositories, as step 2 explains.

## full-end-heading
<!-- Shown: the heading "What you have at the end" of Full Deployment -->
What you have at the end

## full-end
<!-- Shown: Long text. what you have when Full Deployment is done -->
- A Gitea server that holds your copy of each repository.
- Private Cloud Manager at `https://<vm-address>/exec`, and Agent E2 answering inside it from a model on your site.
- The adapter running in VCF Operations. In release 1.0 Private Cloud Manager still shows synthetic data, so the adapter and Private Cloud Manager are not connected to each other yet.

## step-gitea-heading
<!-- Shown: the heading of step 1 -->
1. Set up a local Git server with Gitea

## step-gitea
<!-- Shown: Long text. the text of step 1 -->
[Gitea](https://about.gitea.com/products/gitea/) is a Git server that you run yourself. It replaces GitLab and GitHub for the rest of this guide, so no code leaves your site after the first copy. These steps follow Gitea's own [Docker installation](https://docs.gitea.com/installation/install-with-docker) page, with SQLite and no separate database.

1. Create a folder and enter it: `mkdir gitea && cd gitea`
2. Save this as `docker-compose.yml` in it. The image tag `28.4.0` is the one Gitea's Docker page shows on the day of writing, 7 December 2026. Before you start, check that page for a newer tag.

   ```
   services:
     server:
       image: docker.gitea.com/gitea:28.4.0
       container_name: gitea
       environment:
         - USER_UID=1000
         - USER_GID=1000
       restart: always
       volumes:
         - ./gitea:/data
         - /etc/timezone:/etc/timezone:ro
         - /etc/localtime:/etc/localtime:ro
       ports:
         - "3000:3000"
         - "222:22"
   ```

3. Give the `./gitea` folder to the user and group IDs 1000 and 1000, the ones in the file. Gitea's page warns that the container may not start otherwise.
4. Start it: `docker compose up -d`. *Check: `docker compose ps` lists the container as running.*
5. Open `http://<server-address>:3000` and complete the installation wizard. *Check: Gitea shows its sign-in page.*

Port 3000 speaks plain HTTP. Limit it to your own network with the host's firewall.

## step-copy-heading
<!-- Shown: the heading of step 2 -->
2. Copy the repositories into Gitea

## step-copy
<!-- Shown: Long text. the text of step 2 -->
**Licence notice.** The repositories carry no licence in release 1.0. To copy one for use at your company you need the author's written permission. The terms come with your own deployment after release 1.0. To ask, use [Write to us](/team#write-to-us). Do the steps below only with that permission.

Gitea makes the copy as a pull mirror: it copies the repository once and then fetches later changes by itself. These steps follow Gitea's [repository mirror](https://docs.gitea.com/usage/repo-mirror) page.

1. Sign in to Gitea. Open the Create menu at the top right and choose New Migration.
2. Choose GitHub as the service, and enter the address of the repository: `https://github.com/e1-rahabok/private-cloud-manager`
3. Tick "This repository will be a mirror" and click Migrate repository. *Check: the repository page lists the files and commits.*
4. Repeat for `https://github.com/e1-rahabok/agent-e2`. Add `https://github.com/e1-rahabok/private-cloud-workspace` if you want the specification, and `https://github.com/e1-rahabok/PCM-Adapter` if you want the adapter's documents and tools. The pak itself needs neither.

- Gitea can set up a pull mirror only for a repository that does not yet exist on your server. It cannot turn an existing repository into one.
- To fetch later changes at once, use Synchronize Now in the repository's settings.

A fork of a public repository on GitHub is always public. The Gitea copy lives on your site and is as private as that server.

## step-pcm-heading
<!-- Shown: the heading of step 3 -->
3. Install Private Cloud Manager on a Linux VM

## step-pcm
<!-- Shown: Long text. the text of step 3 -->
The steps are the repository's own [deployment guide](https://github.com/e1-rahabok/private-cloud-manager/blob/main/deploy/README.md). One command changes: it clones from your Gitea. Run everything as root, or with sudo. The commands below are for Debian and Ubuntu.

1. Install the packages: `apt-get update && apt-get install -y python3 python3-yaml git`
2. Create the service user: `useradd --system --home /opt/pcm --shell /usr/sbin/nologin pcm`
3. Clone your copy. The VM must be able to read it from Gitea: `git clone https://<gitea-address>/<owner>/private-cloud-manager /opt/pcm`
4. Create the folders: `install -d -o pcm -g pcm -m 750 /var/lib/pcm && install -d -m 750 -g pcm /etc/pcm`
5. Copy the settings file: `install -m 640 -g pcm /opt/pcm/deploy/pcm.env.example /etc/pcm/pcm.env`
6. Install and start the service: `cp /opt/pcm/deploy/pcm.service /etc/systemd/system/pcm.service && systemctl daemon-reload && systemctl enable --now pcm` *Check: `systemctl status pcm --no-pager` shows it running.*
7. Install nginx: `apt-get install -y nginx`
8. Put a certificate and its key on the VM: your own certificate authority's, or a self-signed pair for a trial. The guide's example paths are `/etc/ssl/certs/pcm.crt` and `/etc/ssl/private/pcm.key`. The key is mode 600 and owned by root.
9. Create `/etc/nginx/sites-available/pcm` with this content. The timeout must be longer than the 180 seconds Private Cloud Manager waits for Agent E2, or the panel shows a gateway error. The guide recommends the headers and the timeout and has not confirmed them on its lab VM.

   ```
   server {
       listen 443 ssl;
       server_name _;

       ssl_certificate     /etc/ssl/certs/pcm.crt;
       ssl_certificate_key /etc/ssl/private/pcm.key;
       ssl_protocols       TLSv1.2 TLSv1.3;

       location / {
           proxy_pass http://127.0.0.1:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $remote_addr;
           proxy_set_header X-Forwarded-Proto https;
           proxy_read_timeout 200s;
       }
   }
   ```

10. Enable it, test the file and reload: `ln -s /etc/nginx/sites-available/pcm /etc/nginx/sites-enabled/pcm && rm -f /etc/nginx/sites-enabled/default`, then `nginx -t && systemctl reload nginx`
11. Set `PCM_ALLOWED_HOSTS` in `/etc/pcm/pcm.env` to the names your browsers use. *Check: `curl -sk https://127.0.0.1/api/exec/summary | head -c 200` answers from Private Cloud Manager. `-k` skips trust of a self-signed certificate.*

- Private Cloud Manager has no sign-in yet. Limit its port to your lab network with the VM's firewall before you open it.
- The guide also lists the unit tests to run; each must report success.

## step-model-heading
<!-- Shown: the heading of step 4 -->
4. Choose and serve a local model

## step-model
<!-- Shown: Long text. the text of step 4, with the table of the three models -->
Agent E2 needs a language model. In Full Deployment the model runs on your GPU server, so customer data stays on site. Agent E2's benchmark tested three models, all dense, from three vendors, and each fits one 48 GB GPU. [models.md](https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/models.md) holds the reasons, the licences and the full results.

| Model | Size and licence | Agent E2 score in the benchmark |
| --- | --- | --- |
| Gemma 4 31B (Google) | 31B dense, Gemma licence | 79% (74% on the hardest level) |
| Qwen3.8 27B (Alibaba) | 27.8B dense, Apache 2.0 | 67% (61%), reasoning off |
| Muse-Glimmer 30B (Meta) | 29.8B, Apache 2.0 | 84% (83%), reasoning effort low |

- **Default: Gemma 4 31B.** Agent E2 ships configured for it, and it needs no reasoning setting.
- Alternative, Muse-Glimmer 30B: the highest score in the benchmark, but it is a reasoning model. It thinks before each answer, so it is slower and can be cut off at the answer limit unless you allow more room.
- Alternative, Qwen3.8 27B: the lowest score of the three in the benchmark, and it was run with reasoning off. In a test without the knowledge base (Base mode), turning thinking on raised its score; the effect with Agent E2 is not measured.
- The scores come from runs through a hosting provider's gateway. Precision, model version and speed can differ on your GPU (models.md, section 2).
- **Not proved yet:** Agent E2 answering from a local server with the network blocked. That live test is planned after release 1.0 ([live-test.md](https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/live-test.md)). Treat steps 4 and 5 as the intended setup, and run your own check.

1. **Build the GPU server.** The live test plan uses a Linux VM with the GPU passed through, 16 or more vCPUs, 64 GB or more memory, and disk for the weights.
2. **Install a model server that speaks the OpenAI-compatible API.** models.md names vLLM, llama.cpp and Ollama. Follow [vLLM's guide](https://docs.vllm.ai/en/latest/serving/online_serving/) or your server's own, and download the weights of your chosen model from Hugging Face.
3. **Check that the server answers.** Send it one question: `curl <server-url>/chat/completions -H "Content-Type: application/json" -d '{"model":"<model-id>","messages":[{"role":"user","content":"Reply with OK"}]}'`. The server URL ends in `/v1`. *Check: the reply holds a message.*

## step-agent-heading
<!-- Shown: the heading of step 5 -->
5. Install Agent E2 and point it at the model

## step-agent
<!-- Shown: Long text. the text of step 5 -->
The repository's one-command script clones from GitHub, so use the hand steps of the [Agent E2 section](https://github.com/e1-rahabok/private-cloud-manager/blob/main/deploy/README.md#agent-e2) of the deployment guide, with your Gitea address.

1. Install the package: `apt-get install -y python3-requests`
2. Clone your copy: `git clone https://<gitea-address>/<owner>/agent-e2 /opt/agent-e2`
3. Create its cache folder: `install -d -o pcm -g pcm -m 750 /opt/agent-e2/harness/.cache`
4. Open `/opt/agent-e2/harness/service_config.yaml`. Set `gateway` to your model server's URL, which ends in `/v1`, and `model` to the model id your server serves. Keep the `model_params` and `sampling` entries under that same id.
5. Set the embeddings. Agent E2 sends them to the same server, to `/embeddings`. Serve an embedding model there and name it in `embedding_model`, or set `embedding_model` to `null` for keyword search only. How much `null` changes the answers is not measured here.
6. Set `AI_GATEWAY_API_KEY=` in `/etc/pcm/pcm.env` to any text. Agent E2 only checks that the variable is not empty, and sends it to your server, which may ignore it.
7. Start the service: `cp /opt/pcm/deploy/agent-e2.service /etc/systemd/system/agent-e2.service && systemctl daemon-reload && systemctl enable --now agent-e2`, then `systemctl restart pcm`. The first start builds its index, about 50 seconds.
8. *Check: `curl -s http://127.0.0.1:8090/v1/health` and `curl -s http://127.0.0.1:8080/api/l2/agent/health` both say the service is up (`"ok": true` and `"available": true`). In the browser, the E2 mark turns dark with a green dot. Ask one question in the Agent E2 panel.*

If the panel says the model cannot be reached, check the server URL and the model id in `service_config.yaml`, restart with `systemctl restart agent-e2`, and read `journalctl -u agent-e2 -n 20`. A later `git pull` in `/opt/agent-e2` can report a conflict in `service_config.yaml`, because you changed it.

## step-adapter-heading
<!-- Shown: the heading of step 6 -->
6. Install the adapter in VCF Operations

## step-adapter
<!-- Shown: Long text. the text of step 6 -->
Follow the steps of [Basic Deployment](#basic-deployment). The pak needs nothing from Gitea.

## step-check-heading
<!-- Shown: the heading of step 7 -->
7. Check the whole

## step-check
<!-- Shown: Long text. the checks of step 7 -->
- Gitea lists your repositories, and a mirror shows the date of its last fetch.
- Private Cloud Manager opens at `https://<vm-address>/exec`.
- The Agent E2 panel answers a question from your own model.
- VCF Operations shows the adapter instance as Collecting.

## step-guides-heading
<!-- Shown: the heading of the last section -->
The guide of each repository

## step-guides
<!-- Shown: Long text. the text of the last section, with the table of the guides -->
The steps above change only where Gitea changes them. The full guide of each part stays in its repository, where it is tested with the code.

| Part | Repository | Install steps |
| --- | --- | --- |
| VCF vCommunity Adapter | [PCM-Adapter](https://github.com/e1-rahabok/PCM-Adapter) | [Installation guide](https://github.com/e1-rahabok/PCM-Adapter/blob/main/docs/installation-guide/installation.md) |
| Private Cloud Manager | [private-cloud-manager](https://github.com/e1-rahabok/private-cloud-manager) | [Deployment guide](https://github.com/e1-rahabok/private-cloud-manager/blob/main/deploy/README.md) |
| Agent E2 | [agent-e2](https://github.com/e1-rahabok/agent-e2) | [Agent E2 section of the deployment guide](https://github.com/e1-rahabok/private-cloud-manager/blob/main/deploy/README.md#agent-e2) |
| The specification | [private-cloud-workspace](https://github.com/e1-rahabok/private-cloud-workspace) | [Read-me file](https://github.com/e1-rahabok/private-cloud-workspace#readme) |
