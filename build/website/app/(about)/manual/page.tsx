import Link from '@/user-interface/frame/PageLink';
import type { Metadata } from 'next';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { SitePage } from '@/user-interface/screens/SitePage';

const TITLE = 'Manual: take the product and copy it privately';
const DESC = 'The two ways to deploy Agent E2, the VCF vCommunity Adapter and Private Cloud Manager, how to copy each repository privately, and where each install guide is.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/manual' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/manual' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const GH = 'https://github.com/e1-rahabok';
// Every install link points to a repository's README or installation guide on GitHub, and the manual copies none of the steps (R-SITE-004).
const ADAPTER_INSTALL = `${GH}/PCM-Adapter/blob/main/docs/installation-guide/installation.md`;
const PCM_INSTALL = `${GH}/private-cloud-manager/blob/main/deploy/README.md`;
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

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <SitePage
        kicker="Manual"
        title="Taking the product"
        intro="The product has three parts that work together: Agent E2, the VCF vCommunity Adapter (an add-on for VMware Cloud Foundation, VCF, Operations) and Private Cloud Manager, with the Private Cloud Workspace that holds the specification that binds them. Each part lives in its own repository on GitHub."
      >
        <h2>The three parts</h2>
        <ul>
          <li><b>Agent E2</b> holds the knowledge base and the agent that answers private cloud operations questions in depth, for experienced administrators. It runs as a service on a Linux virtual machine (VM).</li>
          <li><b>The VCF vCommunity Adapter</b> is a management pack for VCF Operations. It computes key performance indicators (KPIs) inside VCF Operations and publishes them under the key prefix <code>vCommunity|</code>. It is one file, a pak.</li>
          <li><b>Private Cloud Manager</b> is a web application for operations roles. It asks Agent E2 to explain the scores it shows. The prototype runs on synthetic data and connects to neither vCenter nor VCF Operations.{PCM_DEMO_HREF && <> Its hosted copy is at <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" data-pcm-demo>{PCM_DEMO_LABEL}</a>.</>}</li>
        </ul>

        <h2>Two ways to deploy</h2>
        <h3>The pak alone</h3>
        <p>This is the simplest deployment. Install <code>vCommunity_&lt;version&gt;.pak</code> in VCF Operations. The metrics, KPIs, properties, dashboards, reports and alerts then run in your own VCF Operations, with no Linux VM, no Private Cloud Manager and no Agent E2.</p>
        <ul>
          <li>The pak is not signed by VMware or Broadcom, so VCF Operations needs unsigned pak installation switched on once.</li>
          <li><a href={ADAPTER_INSTALL} target="_blank" rel="noopener">Installation guide of the VCF vCommunity Adapter</a></li>
        </ul>
        <h3>The whole product</h3>
        <p>Agent E2 and Private Cloud Manager run as two services on one Linux VM that has systemd, the Linux service manager, and Python 3.9 or later. Private Cloud Manager listens inside the VM, and nginx, a web server, serves it over encrypted web traffic (HTTPS). Agent E2 listens on the loopback only, and Private Cloud Manager calls it there. The adapter is installed in VCF Operations as above.</p>
        <ul>
          <li>Private Cloud Manager has no sign-in yet. Limit its port to your lab network with the VM&apos;s firewall before you open it.</li>
          <li>Agent E2 reaches a model through an AI gateway key kept in the VM&apos;s environment file. A site that cannot send data to a cloud model points Agent E2 at its own model server instead.</li>
          <li><a href={PCM_INSTALL} target="_blank" rel="noopener">Installation of Private Cloud Manager on a Linux VM</a></li>
          <li><a href={E2_INSTALL} target="_blank" rel="noopener">Installation of Agent E2 next to Private Cloud Manager</a></li>
        </ul>

        <h2>Install steps of each repository</h2>
        <p>The steps stay in each repository, where they are tested with the code. Follow the link for the part you install.</p>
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

        <h2>Copying a repository privately</h2>
        <p>The repositories carry no licence in release 1.0. To copy one for use at your company you need the author&apos;s written permission. The terms come with your own deployment after release 1.0. To ask, use <Link href="/team#write-to-us">Write to us</Link>.</p>
        <p>A fork of a public repository on GitHub is always public. To keep your changes private, mirror the repository into a private one that you own.</p>
        <ol>
          <li>Create an empty private repository in your own account or organisation, with no read-me file and no licence file.</li>
          <li>Clone the public repository as a bare copy: <code>git clone --bare {GH}/&lt;repository&gt;.git</code></li>
          <li>Push the copy to your private repository: <code>cd &lt;repository&gt;.git</code>, then <code>git push --mirror https://github.com/&lt;you&gt;/&lt;repository&gt;.git</code></li>
          <li>Delete the bare copy and clone your private repository to work in it.</li>
        </ol>
        <p>To take later changes, add the public repository as a second remote of your private one, fetch from it and merge the branch you follow.</p>
        <p>Do this for each repository you deploy.</p>
      </SitePage>
    </>
  );
}
