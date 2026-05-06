import { z } from 'zod';
import { Node, NodeSchema } from './node.model';
import { Edge, EdgeSchema, RawEdge, normalizeEdges } from './edge.model';

export const RawGraphSchema = z.object({
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
});

export type RawGraph = z.infer<typeof RawGraphSchema>;

export class Graph {
  private nodeMap: Map<string, Node>;
  private adjacencyList: Map<string, string[]>;
  
  constructor(
    public readonly nodes: Node[],
    public readonly edges: Edge[]
  ) {
    this.nodeMap = new Map(nodes.map(n => [n.name, n]));
    this.adjacencyList = this.buildAdjacencyList(edges);
  }
  
  private buildAdjacencyList(edges: Edge[]): Map<string, string[]> {
    const adj = new Map<string, string[]>();
    
    for (const node of this.nodes) {
      adj.set(node.name, []);
    }
    
    for (const edge of edges) {
      const neighbors = adj.get(edge.from);
      if (neighbors) {
        neighbors.push(edge.to);
      }
    }
    
    return adj;
  }
  
  getNode(name: string): Node | undefined {
    return this.nodeMap.get(name);
  }
  
  getNeighbors(nodeName: string): string[] {
    return this.adjacencyList.get(nodeName) ?? [];
  }
  
  hasNode(name: string): boolean {
    return this.nodeMap.has(name);
  }
  
  isTerminal(nodeName: string): boolean {
    const neighbors = this.getNeighbors(nodeName);
    return neighbors.length === 0;
  }
  
  static fromRaw(raw: RawGraph): Graph {
    const validated = RawGraphSchema.parse(raw);
    const normalizedEdges = normalizeEdges(validated.edges as RawEdge[]);
    return new Graph(validated.nodes, normalizedEdges);
  }
}
