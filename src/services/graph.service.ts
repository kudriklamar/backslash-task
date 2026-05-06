import { GraphRepository } from '../repositories/graph-repository.interface';
import { Graph } from '../models/graph.model';
import { Node } from '../models/node.model';
import { Edge } from '../models/edge.model';

export class GraphService {
  constructor(private readonly repository: GraphRepository) {}
  
  async getGraph(): Promise<Graph> {
    return this.repository.getGraph();
  }
  
  async getNodes(): Promise<Node[]> {
    return this.repository.getNodes();
  }
  
  async getNode(id: string): Promise<Node | null> {
    return this.repository.getNodeById(id);
  }
  
  async getEdges(): Promise<Edge[]> {
    return this.repository.getEdges();
  }
}
