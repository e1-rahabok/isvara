# Applications

Address: `/applications`. This file holds the words of the page that compares the two applications, Private Cloud Manager and Your own vCenter. Change the text under a heading. Keep each heading. The page shows the Your own vCenter column and drawing only when that application's hosted copy is part of the site; the entries with "both" in their name are for that case.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Applications for your own private cloud

## browser-description
<!-- Shown: the short description that search results show under the title -->
Private Cloud Manager and Your own vCenter are web applications that run in your own private cloud.

## breadcrumb-home
<!-- Shown: not on the page: the name of the first step of the page's path, in the data that search engines read -->
Home

## breadcrumb-page
<!-- Shown: not on the page: the name of the last step of the page's path, in the data that search engines read -->
Applications

## title-both
<!-- Shown: the big title at the top of the page, when both applications are on the site -->
Web applications for your private cloud

## title-one
<!-- Shown: the big title at the top of the page, when only Private Cloud Manager is on the site -->
An application for your private cloud

## sentence-both
<!-- Shown: the sentence under the title, when both applications are on the site -->
isvara.io has two demo web applications that are meant to run in your own private cloud: Private Cloud Manager (PCM) and Your own vCenter. 
Private Cloud Manager reads the performance data that VMware Cloud Foundation (VCF) collects.

## sentence-one
<!-- Shown: the sentence under the title, when only Private Cloud Manager is on the site -->
isvara.io has a web application that is meant to run in your own private cloud: Private Cloud Manager (PCM).

## name-pcm
<!-- Shown: the name Private Cloud Manager, in the drawing and above its column of the table -->
Private Cloud Manager

## name-vcenter
<!-- Shown: the name Your own vCenter, in the drawing and above its column of the table -->
Your own vCenter

## box-site
<!-- Shown: the name in the top box of the drawing -->
isvara.io

## drawing-title-one
<!-- Shown: the description of the drawing for a screen reader, when only Private Cloud Manager is on the site -->
Two zones. In the Private Cloud zone, Private Cloud Manager calls Agent E2 and VCF Operations. Agent E2 calls the local LLM. The VCF vCommunity Adapter reads the vCenters and publishes metrics to VCF Operations. All of it runs on VMware Cloud Foundation. The Internet zone holds isvara.io, the PCM demo and the public Agent E2. The local LLM is the option for customer sites.

## drawing-title-both
<!-- Shown: the description of the drawing for a screen reader, when both applications are on the site -->
Two zones. In the Private Cloud zone, Private Cloud Manager calls Agent E2 and VCF Operations. Agent E2 calls the local LLM. The VCF vCommunity Adapter reads the vCenters and publishes metrics to VCF Operations. Your own vCenter imitates the vCenters. All of it runs on VMware Cloud Foundation. The Internet zone holds isvara.io, the PCM demo and the public Agent E2. The local LLM is the option for customer sites.

## zone-private
<!-- Shown: the label of the left zone of the drawing -->
Private Cloud

## zone-internet
<!-- Shown: the label of the right zone of the drawing -->
Internet

## box-site-sub
<!-- Shown: the small words under isvara.io in the drawing -->
The Book

## box-pcm-demo
<!-- Shown: the name of the box of the hosted copy of Private Cloud Manager in the drawing -->
PCM demo

## box-pcm-demo-sub
<!-- Shown: the small words under PCM demo in the drawing -->
Synthetic data

## box-agent
<!-- Shown: the name of the Agent E2 boxes in the drawing -->
Agent E2

## box-agent-sub
<!-- Shown: the small words under Agent E2 in the Private Cloud zone of the drawing -->
Service next to PCM

## box-agent-public-sub
<!-- Shown: the small words under Agent E2 in the Internet zone of the drawing -->
Container image on Vercel

## box-llm
<!-- Shown: the name of the box of the local model in the drawing -->
Local LLM

## box-llm-sub
<!-- Shown: the small words under Local LLM in the drawing -->
For customer sites

## box-adapter
<!-- Shown: the name of the box of the adapter in the drawing -->
VCF vCommunity Adapter

## box-adapter-sub
<!-- Shown: the small words under the adapter in the drawing -->
Cloud Proxy container

## box-vcenters
<!-- Shown: the name of the box of the vCenters in the drawing -->
vCenters

## box-vcenter-sub
<!-- Shown: the small words under Your own vCenter in the drawing -->
Web application

## box-vcf
<!-- Shown: the name of the bar at the bottom of the Private Cloud zone in the drawing -->
VMware Cloud Foundation

## box-vcf-sub
<!-- Shown: the small words on the bar of VMware Cloud Foundation in the drawing -->
The platform under everything above

## link-http
<!-- Shown: the label of the arrow from Private Cloud Manager to Agent E2 -->
HTTP

## link-llm
<!-- Shown: the label of the arrow from Agent E2 to the local LLM -->
OpenAI-compatible API

## link-suite
<!-- Shown: the label of the arrow from Private Cloud Manager to VCF Operations -->
Encrypted HTTP, Suite API

## link-publish
<!-- Shown: the label of the arrow from the adapter to VCF Operations -->
Publishes metrics

## link-reads
<!-- Shown: the label of the arrow from the adapter to the vCenters -->
Reads

## link-imitates
<!-- Shown: the label of the dashed arrow from Your own vCenter to the vCenters -->
Imitates

## link-secret
<!-- Shown: the label of the arrow from the PCM demo to the public Agent E2 -->
Encrypted HTTP, shared secret

## caption
<!-- Shown: the line under the drawing -->
In your private cloud, everything stands on VMware Cloud Foundation. Agent E2 can use a local large language model (LLM). On the Internet, isvara.io links to the PCM demo.

## box-pcm-sub
<!-- Shown: the small words under the name of Private Cloud Manager in the drawing -->
Web application

## box-vcops
<!-- Shown: the name of the box of VCF Operations in the drawing -->
VCF Operations

## row-heading
<!-- Shown: the heading of the first column of the table, for a screen reader only -->
Row

## row-what-label
<!-- Shown: the label of the first row of the table -->
What it is

## row-what-pcm
<!-- Shown: the first row of the table, the Private Cloud Manager column -->
Private Cloud Manager: a rebuilt VCF Operations screen for performance and capacity, with Agent E2 explaining each score.

## row-what-vcenter
<!-- Shown: the first row of the table, the Your own vCenter column -->
A rebuilt vCenter screen with an overview of all your vCenters above it.

## row-who-label
<!-- Shown: the label of the second row of the table -->
Who it is for

## row-who-pcm
<!-- Shown: the second row of the table, the Private Cloud Manager column -->
Administrators who run performance and capacity in VCF Operations.

## row-who-vcenter
<!-- Shown: the second row of the table, the Your own vCenter column -->
Administrators who want a vCenter screen they can change to fit their own work.

## row-where-label
<!-- Shown: the label of the third row of the table -->
Where it runs

## row-where-pcm
<!-- Shown: the third row of the table, the Private Cloud Manager column -->
On a container, in a Linux virtual machine in your private cloud.

## row-where-vcenter
<!-- Shown: the third row of the table, the Your own vCenter column -->
In a browser, served from a web server in your private cloud.

## row-reads-label
<!-- Shown: the label of the fourth row of the table -->
What it reads

## row-reads-pcm
<!-- Shown: the fourth row of the table, the Private Cloud Manager column -->
VCF Operations, through the VCF vCommunity Adapter.

## row-reads-vcenter
<!-- Shown: the fourth row of the table, the Your own vCenter column -->
Sample data, and files from RVTools, a free program that exports a vSphere inventory to a spreadsheet. You drop them into the browser.

## row-get-label
<!-- Shown: the label of the fifth row of the table -->
How to get it

## row-get-pcm-before
<!-- Shown: the words before the link, in the fifth row of the table, the Private Cloud Manager column -->
Take it with the workspace, as

## row-get-pcm-link
<!-- Shown: the link in the fifth row of the table, the Private Cloud Manager column; it opens the manual -->
the manual

## row-get-pcm-after
<!-- Shown: the words after the link, in the fifth row of the table, the Private Cloud Manager column -->
says.

## row-get-vcenter
<!-- Shown: the words before the link, in the fifth row of the table, the Your own vCenter column -->
Fork the isvara repository, build it, deploy it and take updates from it.

## row-get-vcenter-link
<!-- Shown: the link in the fifth row of the table, the Your own vCenter column; it opens the application's folder -->
The application's folder and its read-me file

## row-get-vcenter-end
<!-- Shown: the full stop after the link, in the fifth row of the table, the Your own vCenter column -->
.

## row-try-label
<!-- Shown: the label of the sixth row of the table -->
Try it online

## row-try-link
<!-- Shown: the link in the sixth row of the table, one for each application, to its hosted copy -->
Try the hosted copy

## row-try-closed
<!-- Shown: the sixth row of the table, the Private Cloud Manager column, while its hosted copy is not open -->
The hosted copy is not open yet.
