import { z } from 'zod';

export const VulnerabilitySchema = z.object({
  file: z.string(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  message: z.string(),
  metadata: z.object({
    cwe: z.string(),
  }).optional(),
});

export type Vulnerability = z.infer<typeof VulnerabilitySchema>;

export const NodeKindSchema = z.enum(['service', 'rds', 'sqs']);
export type NodeKind = z.infer<typeof NodeKindSchema>;

export const SINK_KINDS: NodeKind[] = ['rds'];

export const NodeSchema = z.object({
  name: z.string(),
  kind: NodeKindSchema,
  language: z.string().optional(),
  path: z.string().optional(),
  publicExposed: z.boolean().optional().default(false),
  vulnerabilities: z.array(VulnerabilitySchema).optional(),
  metadata: z.record(z.string(), z.string()).optional(),
});

export type Node = z.infer<typeof NodeSchema>;

export function isSinkNode(node: Node): boolean {
  return SINK_KINDS.includes(node.kind);
}

export function hasVulnerabilities(node: Node): boolean {
  return (node.vulnerabilities?.length ?? 0) > 0;
}

export function isPublicExposed(node: Node): boolean {
  return node.publicExposed === true;
}
