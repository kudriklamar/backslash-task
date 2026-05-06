import { z } from 'zod';

export const EdgeSchema = z.object({
  from: z.string(),
  to: z.union([z.string(), z.array(z.string())]),
});

export type RawEdge = z.infer<typeof EdgeSchema>;

export interface Edge {
  from: string;
  to: string;
}

export function normalizeEdges(rawEdges: RawEdge[]): Edge[] {
  const edges: Edge[] = [];
  
  for (const rawEdge of rawEdges) {
    const targets = Array.isArray(rawEdge.to) ? rawEdge.to : [rawEdge.to];
    for (const target of targets) {
      edges.push({ from: rawEdge.from, to: target });
    }
  }
  
  return edges;
}
