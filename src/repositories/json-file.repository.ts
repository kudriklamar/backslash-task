import fs from 'fs/promises';
import path from 'path';
import { GraphRepository } from './graph-repository.interface';
import { Graph, RawGraphSchema } from '../models/graph.model';
import { Node } from '../models/node.model';
import { Edge } from '../models/edge.model';

export class JsonFileRepository implements GraphRepository {
  private graph: Graph | null = null;
  private readonly absolutePath: string;
  
  constructor(filePath: string) {
    this.absolutePath = path.resolve(process.cwd(), filePath);
  }
  
  async getGraph(): Promise<Graph> {
    if (!this.graph) {
      await this.loadGraph();
    }
    return this.graph!;
  }
  
  async getNodes(): Promise<Node[]> {
    const graph = await this.getGraph();
    return graph.nodes;
  }
  
  async getNodeById(id: string): Promise<Node | null> {
    const graph = await this.getGraph();
    return graph.getNode(id) ?? null;
  }
  
  async getEdges(): Promise<Edge[]> {
    const graph = await this.getGraph();
    return graph.edges;
  }
  
  async getOutgoingEdges(nodeId: string): Promise<Edge[]> {
    const graph = await this.getGraph();
    return graph.edges.filter(e => e.from === nodeId);
  }
  
  private async loadGraph(): Promise<void> {
    const fileContent = await fs.readFile(this.absolutePath, 'utf-8');
    const rawData = JSON.parse(fileContent);
    const validated = RawGraphSchema.parse(rawData);
    this.graph = Graph.fromRaw(validated);
  }
  
  async reload(): Promise<void> {
    this.graph = null;
    await this.loadGraph();
  }
}
