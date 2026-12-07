import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { field } from './reading.mjs';

// The two prompts (R-MCP-011): a ready sequence for the two workflows that agents get wrong most. They hold no secret and name no host.

const user = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] });

export function registerPrompts(server: McpServer) {
  server.registerPrompt(
    'score_my_estate',
    {
      title: 'Score my estate',
      description: 'Steps to score the VMs of an estate: read the four counters from VCF Operations the way the guide measures them, then run the health check.',
      argsSchema: { period: z.string().max(80).optional().describe('The period to read, such as "last 30 days". The guide measures over a month.') },
    },
    ({ period }) => user([
      'Score the VMs of my estate with the Isvara health check.',
      '1. Read the resource isvara://thresholds. It states the four indicators and how to measure a VM.',
      `2. With your VCF Operations server, read CPU ready, memory contention, disk latency and transmit dropped packets for every VM over ${field(period, 80) || 'the last 30 days'}. For each VM and each counter take the 99th percentile of its 5-minute averages. Do not use the single worst interval: the guide calls it an outlier.`,
      '3. Call health_check with the VMs, their cluster and those four values. Leave a counter out when you could not read it.',
      '4. Tell me the estate score, the clusters that score worst and the findings. Give me the link the tool returns, so I can open the full report.',
    ].join('\n')),
  );

  server.registerPrompt(
    'answer_with_citations',
    {
      title: 'Answer with citations',
      description: 'Steps to answer a question about running a private cloud from the Book, with the address of each section used.',
      argsSchema: { question: z.string().min(1).max(1000).describe('The question to answer.') },
    },
    ({ question }) => user([
      `Answer this question from the Isvara Book: ${field(question, 1000)}`,
      '1. Call search_book with the key words of the question. Look at the section IDs of the results.',
      '2. Call read_section for the one to three sections that fit best. Read the text, not only the snippet.',
      '3. Answer in your own words from what you read. Say when the Book does not cover the point.',
      '4. After each claim, cite the section by its address, such as https://isvara.io/read/part-3/cpu/architecture#cpu-vs-vcpu. Use only addresses the tools returned.',
    ].join('\n')),
  );
}
