import { Graph } from '../models/graph.model';
import { Node } from '../models/node.model';
import { Edge } from '../models/edge.model';

export interface GraphRepository {
  getGraph(): Promise<Graph>;
  
  getNodes(): Promise<Node[]>;
  
  getNodeById(id: string): Promise<Node | null>;
  
  getEdges(): Promise<Edge[]>;
  
  getOutgoingEdges(nodeId: string): Promise<Edge[]>;
}
