import Link from '@/user-interface/frame/PageLink';
import type { Metadata } from 'next';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { SitePage } from '@/user-interface/screens/SitePage';

const TITLE = 'Manual: build your own private cloud on premises';
const DESC = 'A step-by-step guide for a VMware administrator: Basic Deployment installs just the pak; Full Deployment adds a local Git server (Gitea), a Linux VM with Private Cloud Manager and Agent E2, and a local model.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/manual' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/manual' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const GH = 'https://github.com/e1-rahabok';
// Every install link points to a repository's README or installation guide on GitHub. The manual copies a guide's steps only where Gitea changes one (R-SITE-004).
const ADAPTER_INSTALL = `${GH}/PCM-Adapter/blob/main/docs/installation-guide/installation.md`;
const PCM_INSTALL = `${GH}/private-cloud-manager/blob/main/deploy/README.md`;
const ADAPTER_DOCS = `${GH}/PCM-Adapter/blob/main/docs`;
const E2_INSTALL = `${GH}/private-cloud-manager/blob/main/deploy/README.md#agent-e2`;

const SITE_URL = 'https://isvara.io';
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Manual', item: `${SITE_URL}/manual` },
      ],
    },
    { '@type': 'TechArticle', headline: TITLE, url: `${SITE_URL}/manual`, description: DESC, inLanguage: 'en-GB', isPartOf: { '@id': `${SITE_URL}/#website` }, author: { '@id': `${SITE_URL}/#org` } },
  ],
};

const MODELS = `${GH}/agent-e2/blob/main/benchmark/models.md`;
const LIVE_TEST = `${GH}/agent-e2/blob/main/benchmark/live-test.md`;
const GITEA = 'https://about.gitea.com/products/gitea/';
const GITEA_DOCKER = 'https://docs.gitea.com/installation/install-with-docker';
const GITEA_MIRROR = 'https://docs.gitea.com/usage/repo-mirror';


const NGINX = `server {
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
}`;

const COMPOSE = `services:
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
      - "222:22"`;

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <SitePage
        kicker="Manual"
        title="Build your private cloud on premises"
        intro="A step-by-step guide for a VMware administrator. Basic Deployment installs one file in VCF Operations. Full Deployment brings everything onto your own site: a Git server, a Linux virtual machine (VM) with Private Cloud Manager and Agent E2, and a language model that runs on your own graphics processing unit (GPU)."
      >
        <h2 id="what-you-build">What you build</h2>
        <ul>
          <li><b>The VCF vCommunity Adapter</b> is a management pack for VMware Cloud Foundation (VCF) Operations. It computes key performance indicators (KPIs) inside VCF Operations and publishes them under the key prefix <code>vCommunity|</code>. It is one file, a pak.</li>
          <li><b>Private Cloud Manager</b> is a web application for operations roles. The prototype runs on synthetic data and connects to neither vCenter nor VCF Operations.{PCM_DEMO_HREF && <> Its hosted copy is at <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" data-pcm-demo>{PCM_DEMO_LABEL}</a>.</>}</li>
          <li><b>Agent E2</b> holds the knowledge base and the agent that answers private cloud operations questions in depth. Private Cloud Manager asks it to explain the scores it shows. It needs a language model, and in Full Deployment that model runs on your site.</li>
        </ul>
        <p>On this page:</p>
        <ul>
          <li><a href="#basic-deployment">Basic Deployment</a>: just the pak.</li>
          <li><a href="#full-deployment">Full Deployment</a>, in order:
            <ol>
              <li><a href="#full-gitea">Set up a local Git server with Gitea</a></li>
              <li><a href="#full-copy">Copy the repositories into Gitea</a></li>
              <li><a href="#full-pcm">Install Private Cloud Manager on a Linux VM</a></li>
              <li><a href="#full-model">Choose and serve a local model</a></li>
              <li><a href="#full-agent">Install Agent E2 and point it at the model</a></li>
              <li><a href="#full-adapter">Install the adapter in VCF Operations</a></li>
              <li><a href="#full-check">Check the whole</a></li>
              <li><a href="#full-guides">The guide of each repository</a></li>
            </ol>
          </li>
        </ul>

        <h2 id="basic-deployment">Basic Deployment</h2>
        <p>This deployment is just the pak, the package file of a management pack (PAK). You install one file in VCF Operations. You need no Git server, no GitHub repository, no Linux VM, no Private Cloud Manager and no Agent E2. The metrics, KPIs, properties, dashboards, reports and alerts then run in your own VCF Operations.</p>
        <h3 id="basic-before">Before you start</h3>
        <ul>
          <li>VCF Operations 8.18 or later, and vCenter Server 8 or later, including VCF 9.x.</li>
          <li>A VCF Operations Cloud Proxy that can reach the vCenter Server.</li>
          <li>Each Cloud Proxy can reach the container registry <code>ghcr.io</code> over an encrypted connection (HTTPS). If it cannot, follow the <a href={`${ADAPTER_DOCS}/installation-guide/dark-site.md`} target="_blank" rel="noopener">dark site installation</a> to use a private registry.</li>
          <li>A vCenter account with the Read-only role, with Propagate to children selected, and the <code>Host.Configuration.ImageConfiguration</code> privilege. <a href={`${ADAPTER_DOCS}/installation-guide/system-requirements.md`} target="_blank" rel="noopener">System requirements</a> lists the rest.</li>
        </ul>
        <h3 id="basic-end">What you have at the end</h3>
        <p>VCF vCommunity Adapter is on the Repository tab of VCF Operations, and each adapter instance collects data from its vCenter.</p>
        <h3 id="basic-steps">Steps</h3>
        <ol>
          <li><b>Get the pak.</b> Download <code>vCommunity_&lt;version&gt;.pak</code> from the <a href={`${GH}/PCM-Adapter/releases`} target="_blank" rel="noopener">Releases page</a> of the adapter. You clone nothing. <i>Check: the file name holds a version number.</i></li>
          <li><b>Allow unsigned paks, once for each VCF Operations instance.</b> The pak is not signed by VMware or Broadcom. Open <code>https://&lt;VCF_Ops&gt;/admin</code>, go to Administrator Settings, then Security Settings, and turn on Activate Unsigned PAK Installation. <i>Check: the installation wizard in the next step shows the checkbox &quot;Ignore the PAK file signature checking&quot;.</i></li>
          <li><b>Install the pak.</b> Go to Administration, Integrations, Repository and click Add. Browse to the pak and select &quot;Ignore the PAK file signature checking&quot;. Upload, click Next, accept the End User License Agreement, click Next, then Finish. <i>Check: VCF vCommunity Adapter is listed on the Repository tab.</i></li>
          <li><b>Set the policy before you create an instance.</b> Some host network metrics the adapter reads are off by default in VCF Operations, so features that use them show no data. Follow <a href={`${ADAPTER_DOCS}/configuration-guide/policy.md`} target="_blank" rel="noopener">Policy</a>: under Administration, Configurations, Policy Definition, edit the policy that applies to your ESXi hosts, activate the metrics the guide lists under Host System, Network, and save. <i>Check: the metrics have data from the next collection cycle.</i></li>
          <li><b>Create an adapter instance for each vCenter.</b> Installing the pak does not start collection. Follow <a href={`${ADAPTER_DOCS}/configuration-guide/adapter-instance.md`} target="_blank" rel="noopener">Adapter Instance</a>. <i>Check: under Administration, Integrations, Accounts, the instance shows Collecting after about 5 minutes, and its tooltip says &quot;Status: Data receiving&quot;.</i></li>
          <li><b>After each upgrade, restart collection.</b> An instance can stop collecting after an upgrade. Stop it and start it again, as the <a href={ADAPTER_INSTALL} target="_blank" rel="noopener">installation guide</a> describes under &quot;After an Upgrade: Restart Collection&quot;.</li>
        </ol>

        <h2 id="full-deployment">Full Deployment</h2>
        <p>Full Deployment adds Private Cloud Manager and Agent E2 on a Linux VM, with every repository read from a Git server you run, and a language model on your own GPU. Step 6 installs the adapter in VCF Operations.</p>
        <h3 id="full-before">Before you start</h3>
        <ul>
          <li><b>A host for Gitea</b> with Docker Engine and the Docker Compose plugin. <a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener">Install them as Docker describes</a>.</li>
          <li><b>A Linux VM</b> with systemd, Python 3.9 or later, PyYAML and git, plus nginx for HTTPS, and a certificate and key for it.</li>
          <li><b>A GPU server for the model.</b> The three models below fit one 48 GB GPU, at 4-bit or 8-bit precision, with room for the context the model reads (<a href={MODELS} target="_blank" rel="noopener">models.md</a>, section 3).</li>
          <li><b>Internet access once</b>, for the first copy of each repository from GitHub, and to download the model weights.</li>
          <li><b>The author&apos;s written permission</b> to copy the repositories, as step 2 explains.</li>
        </ul>
        <h3 id="full-end">What you have at the end</h3>
        <ul>
          <li>A Gitea server that holds your copy of each repository.</li>
          <li>Private Cloud Manager at <code>https://&lt;vm-address&gt;/exec</code>, and Agent E2 answering inside it from a model on your site.</li>
          <li>The adapter running in VCF Operations. In release 1.0 Private Cloud Manager still shows synthetic data, so the adapter and Private Cloud Manager are not connected to each other yet.</li>
        </ul>

        <h3 id="full-gitea">1. Set up a local Git server with Gitea</h3>
        <p><a href={GITEA} target="_blank" rel="noopener">Gitea</a> is a Git server that you run yourself. It replaces GitLab and GitHub for the rest of this guide, so no code leaves your site after the first copy. These steps follow Gitea&apos;s own <a href={GITEA_DOCKER} target="_blank" rel="noopener">Docker installation</a> page, with SQLite and no separate database.</p>
        <ol>
          <li>Create a folder and enter it: <code>mkdir gitea &amp;&amp; cd gitea</code></li>
          <li>Save this as <code>docker-compose.yml</code> in it. The image tag <code>28.4.0</code> is the one Gitea&apos;s Docker page shows on the day of writing, 7 December 2026. Before you start, check that page for a newer tag.
            <pre><code>{COMPOSE}</code></pre>
          </li>
          <li>Give the <code>./gitea</code> folder to the user and group IDs 1000 and 1000, the ones in the file. Gitea&apos;s page warns that the container may not start otherwise.</li>
          <li>Start it: <code>docker compose up -d</code>. <i>Check: <code>docker compose ps</code> lists the container as running.</i></li>
          <li>Open <code>http://&lt;server-address&gt;:3000</code> and complete the installation wizard. <i>Check: Gitea shows its sign-in page.</i></li>
        </ol>
        <p>Port 3000 speaks plain HTTP. Limit it to your own network with the host&apos;s firewall.</p>

        <h3 id="full-copy">2. Copy the repositories into Gitea</h3>
        <p><b>Licence notice.</b> The repositories carry no licence in release 1.0. To copy one for use at your company you need the author&apos;s written permission. The terms come with your own deployment after release 1.0. To ask, use <Link href="/team#write-to-us">Write to us</Link>. Do the steps below only with that permission.</p>
        <p>Gitea makes the copy as a pull mirror: it copies the repository once and then fetches later changes by itself. These steps follow Gitea&apos;s <a href={GITEA_MIRROR} target="_blank" rel="noopener">repository mirror</a> page.</p>
        <ol>
          <li>Sign in to Gitea. Open the Create menu at the top right and choose New Migration.</li>
          <li>Choose GitHub as the service, and enter the address of the repository: <code>{GH}/private-cloud-manager</code></li>
          <li>Tick &quot;This repository will be a mirror&quot; and click Migrate repository. <i>Check: the repository page lists the files and commits.</i></li>
          <li>Repeat for <code>{GH}/agent-e2</code>. Add <code>{GH}/private-cloud-workspace</code> if you want the specification, and <code>{GH}/PCM-Adapter</code> if you want the adapter&apos;s documents and tools. The pak itself needs neither.</li>
        </ol>
        <ul>
          <li>Gitea can set up a pull mirror only for a repository that does not yet exist on your server. It cannot turn an existing repository into one.</li>
          <li>To fetch later changes at once, use Synchronize Now in the repository&apos;s settings.</li>
        </ul>
        <p>A fork of a public repository on GitHub is always public. The Gitea copy lives on your site and is as private as that server.</p>

        <h3 id="full-pcm">3. Install Private Cloud Manager on a Linux VM</h3>
        <p>The steps are the repository&apos;s own <a href={PCM_INSTALL} target="_blank" rel="noopener">deployment guide</a>. One command changes: it clones from your Gitea. Run everything as root, or with sudo. The commands below are for Debian and Ubuntu.</p>
        <ol>
          <li>Install the packages: <code>apt-get update &amp;&amp; apt-get install -y python3 python3-yaml git</code></li>
          <li>Create the service user: <code>useradd --system --home /opt/pcm --shell /usr/sbin/nologin pcm</code></li>
          <li>Clone your copy. The VM must be able to read it from Gitea: <code>git clone https://&lt;gitea-address&gt;/&lt;owner&gt;/private-cloud-manager /opt/pcm</code></li>
          <li>Create the folders: <code>install -d -o pcm -g pcm -m 750 /var/lib/pcm &amp;&amp; install -d -m 750 -g pcm /etc/pcm</code></li>
          <li>Copy the settings file: <code>install -m 640 -g pcm /opt/pcm/deploy/pcm.env.example /etc/pcm/pcm.env</code></li>
          <li>Install and start the service: <code>cp /opt/pcm/deploy/pcm.service /etc/systemd/system/pcm.service &amp;&amp; systemctl daemon-reload &amp;&amp; systemctl enable --now pcm</code> <i>Check: <code>systemctl status pcm --no-pager</code> shows it running.</i></li>
          <li>Install nginx: <code>apt-get install -y nginx</code></li>
          <li>Put a certificate and its key on the VM: your own certificate authority&apos;s, or a self-signed pair for a trial. The guide&apos;s example paths are <code>/etc/ssl/certs/pcm.crt</code> and <code>/etc/ssl/private/pcm.key</code>. The key is mode 600 and owned by root.</li>
          <li>Create <code>/etc/nginx/sites-available/pcm</code> with this content. The timeout must be longer than the 180 seconds Private Cloud Manager waits for Agent E2, or the panel shows a gateway error. The guide recommends the headers and the timeout and has not confirmed them on its lab VM.
            <pre><code>{NGINX}</code></pre>
          </li>
          <li>Enable it, test the file and reload: <code>ln -s /etc/nginx/sites-available/pcm /etc/nginx/sites-enabled/pcm &amp;&amp; rm -f /etc/nginx/sites-enabled/default</code>, then <code>nginx -t &amp;&amp; systemctl reload nginx</code></li>
          <li>Set <code>PCM_ALLOWED_HOSTS</code> in <code>/etc/pcm/pcm.env</code> to the names your browsers use. <i>Check: <code>curl -sk https://127.0.0.1/api/exec/summary | head -c 200</code> answers from Private Cloud Manager. <code>-k</code> skips trust of a self-signed certificate.</i></li>
        </ol>
        <ul>
          <li>Private Cloud Manager has no sign-in yet. Limit its port to your lab network with the VM&apos;s firewall before you open it.</li>
          <li>The guide also lists the unit tests to run; each must report success.</li>
        </ul>

        <h3 id="full-model">4. Choose and serve a local model</h3>
        <p>Agent E2 needs a language model. In Full Deployment the model runs on your GPU server, so customer data stays on site. Agent E2&apos;s benchmark tested three models, all dense, from three vendors, and each fits one 48 GB GPU. <a href={MODELS} target="_blank" rel="noopener">models.md</a> holds the reasons, the licences and the full results.</p>
        <div style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Model</th><th>Size and licence</th><th>Agent E2 score in the benchmark</th></tr></thead>
          <tbody>
            <tr><td>Gemma 4 31B (Google)</td><td>31B dense, Gemma licence</td><td>79% (74% on the hardest level)</td></tr>
            <tr><td>Qwen3.8 27B (Alibaba)</td><td>27.8B dense, Apache 2.0</td><td>67% (61%), reasoning off</td></tr>
            <tr><td>Muse-Glimmer 30B (Meta)</td><td>29.8B, Apache 2.0</td><td>84% (83%), reasoning effort low</td></tr>
          </tbody>
        </table>
        </div>
        <ul>
          <li><b>Default: Gemma 4 31B.</b> Agent E2 ships configured for it, and it needs no reasoning setting.</li>
          <li>Alternative, Muse-Glimmer 30B: the highest score in the benchmark, but it is a reasoning model. It thinks before each answer, so it is slower and can be cut off at the answer limit unless you allow more room.</li>
          <li>Alternative, Qwen3.8 27B: the lowest score of the three in the benchmark, and it was run with reasoning off. In a test without the knowledge base (Base mode), turning thinking on raised its score; the effect with Agent E2 is not measured.</li>
          <li>The scores come from runs through a hosting provider&apos;s gateway. Precision, model version and speed can differ on your GPU (models.md, section 2).</li>
          <li><b>Not proved yet:</b> Agent E2 answering from a local server with the network blocked. That live test is planned after release 1.0 (<a href={LIVE_TEST} target="_blank" rel="noopener">live-test.md</a>). Treat steps 4 and 5 as the intended setup, and run your own check.</li>
        </ul>
        <ol>
          <li><b>Build the GPU server.</b> The live test plan uses a Linux VM with the GPU passed through, 16 or more vCPUs, 64 GB or more memory, and disk for the weights.</li>
          <li><b>Install a model server that speaks the OpenAI-compatible API.</b> models.md names vLLM, llama.cpp and Ollama. Follow <a href="https://docs.vllm.ai/en/latest/serving/online_serving/" target="_blank" rel="noopener">vLLM&apos;s guide</a> or your server&apos;s own, and download the weights of your chosen model from Hugging Face.</li>
          <li><b>Check that the server answers.</b> Send it one question: <code>curl &lt;server-url&gt;/chat/completions -H &quot;Content-Type: application/json&quot; -d &apos;&#123;&quot;model&quot;:&quot;&lt;model-id&gt;&quot;,&quot;messages&quot;:[&#123;&quot;role&quot;:&quot;user&quot;,&quot;content&quot;:&quot;Reply with OK&quot;&#125;]&#125;&apos;</code>. The server URL ends in <code>/v1</code>. <i>Check: the reply holds a message.</i></li>
        </ol>

        <h3 id="full-agent">5. Install Agent E2 and point it at the model</h3>
        <p>The repository&apos;s one-command script clones from GitHub, so use the hand steps of the <a href={E2_INSTALL} target="_blank" rel="noopener">Agent E2 section</a> of the deployment guide, with your Gitea address.</p>
        <ol>
          <li>Install the package: <code>apt-get install -y python3-requests</code></li>
          <li>Clone your copy: <code>git clone https://&lt;gitea-address&gt;/&lt;owner&gt;/agent-e2 /opt/agent-e2</code></li>
          <li>Create its cache folder: <code>install -d -o pcm -g pcm -m 750 /opt/agent-e2/harness/.cache</code></li>
          <li>Open <code>/opt/agent-e2/harness/service_config.yaml</code>. Set <code>gateway</code> to your model server&apos;s URL, which ends in <code>/v1</code>, and <code>model</code> to the model id your server serves. Keep the <code>model_params</code> and <code>sampling</code> entries under that same id.</li>
          <li>Set the embeddings. Agent E2 sends them to the same server, to <code>/embeddings</code>. Serve an embedding model there and name it in <code>embedding_model</code>, or set <code>embedding_model</code> to <code>null</code> for keyword search only. How much <code>null</code> changes the answers is not measured here.</li>
          <li>Set <code>AI_GATEWAY_API_KEY=</code> in <code>/etc/pcm/pcm.env</code> to any text. Agent E2 only checks that the variable is not empty, and sends it to your server, which may ignore it.</li>
          <li>Start the service: <code>cp /opt/pcm/deploy/agent-e2.service /etc/systemd/system/agent-e2.service &amp;&amp; systemctl daemon-reload &amp;&amp; systemctl enable --now agent-e2</code>, then <code>systemctl restart pcm</code>. The first start builds its index, about 50 seconds.</li>
          <li><i>Check: <code>curl -s http://127.0.0.1:8090/v1/health</code> and <code>curl -s http://127.0.0.1:8080/api/l2/agent/health</code> both say the service is up (<code>&quot;ok&quot;: true</code> and <code>&quot;available&quot;: true</code>). In the browser, the E2 mark turns dark with a green dot. Ask one question in the Agent E2 panel.</i></li>
        </ol>
        <p>If the panel says the model cannot be reached, check the server URL and the model id in <code>service_config.yaml</code>, restart with <code>systemctl restart agent-e2</code>, and read <code>journalctl -u agent-e2 -n 20</code>. A later <code>git pull</code> in <code>/opt/agent-e2</code> can report a conflict in <code>service_config.yaml</code>, because you changed it.</p>

        <h3 id="full-adapter">6. Install the adapter in VCF Operations</h3>
        <p>Follow the steps of <a href="#basic-deployment">Basic Deployment</a>. The pak needs nothing from Gitea.</p>

        <h3 id="full-check">7. Check the whole</h3>
        <ul>
          <li>Gitea lists your repositories, and a mirror shows the date of its last fetch.</li>
          <li>Private Cloud Manager opens at <code>https://&lt;vm-address&gt;/exec</code>.</li>
          <li>The Agent E2 panel answers a question from your own model.</li>
          <li>VCF Operations shows the adapter instance as Collecting.</li>
        </ul>

        <h3 id="full-guides">The guide of each repository</h3>
        <p>The steps above change only where Gitea changes them. The full guide of each part stays in its repository, where it is tested with the code.</p>
        <div style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Part</th><th>Repository</th><th>Install steps</th></tr></thead>
          <tbody>
            <tr><td>VCF vCommunity Adapter</td><td><a href={`${GH}/PCM-Adapter`} target="_blank" rel="noopener">PCM-Adapter</a></td><td><a href={ADAPTER_INSTALL} target="_blank" rel="noopener">Installation guide</a></td></tr>
            <tr><td>Private Cloud Manager</td><td><a href={`${GH}/private-cloud-manager`} target="_blank" rel="noopener">private-cloud-manager</a></td><td><a href={PCM_INSTALL} target="_blank" rel="noopener">Deployment guide</a></td></tr>
            <tr><td>Agent E2</td><td><a href={`${GH}/agent-e2`} target="_blank" rel="noopener">agent-e2</a></td><td><a href={E2_INSTALL} target="_blank" rel="noopener">Agent E2 section of the deployment guide</a></td></tr>
            <tr><td>The specification</td><td><a href={`${GH}/private-cloud-workspace`} target="_blank" rel="noopener">private-cloud-workspace</a></td><td><a href={`${GH}/private-cloud-workspace#readme`} target="_blank" rel="noopener">Read-me file</a></td></tr>
          </tbody>
        </table>
        </div>
      </SitePage>
    </>
  );
}
