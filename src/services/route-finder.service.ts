import { GraphRepository } from '../repositories/graph-repository.interface';
import { Graph } from '../models/graph.model';
import { Route, generateRouteId } from '../models/route.model';
import { NotFoundError } from '../errors/app-error';

export interface RouteFinderOptions {
  enableCache?: boolean;
}

export class RouteFinderService {
  private cachedRoutes: Route[] | null = null;
  private readonly cacheEnabled: boolean;

  constructor(
    private readonly repository: GraphRepository,
    options: RouteFinderOptions = {}
  ) {
    this.cacheEnabled = options.enableCache ?? false;
  }

  async findAllRoutes(): Promise<Route[]> {
    if (this.cacheEnabled && this.cachedRoutes) {
      return this.cachedRoutes;
    }

    const routes = await this.computeAllRoutes();

    if (this.cacheEnabled) {
      this.cachedRoutes = routes;
    }

    return routes;
  }

  private async computeAllRoutes(): Promise<Route[]> {
    const graph = await this.repository.getGraph();
    const routes: Route[] = [];

    for (const node of graph.nodes) {
      const visited = new Set<string>([node.name]);
      this.dfs(graph, node.name, [node.name], visited, routes);
    }

    return routes;
  }

  private dfs(
    graph: Graph,
    currentNode: string,
    currentPath: string[],
    visited: Set<string>,
    routes: Route[]
  ): void {
    const neighbors = graph.getNeighbors(currentNode);

    if (neighbors.length === 0) {
      routes.push({
        id: generateRouteId(currentPath),
        path: [...currentPath],
      });
      return;
    }

    let hasUnvisitedNeighbor = false;

    for (const neighbor of neighbors) {
      if (visited.has(neighbor)) {
        continue;
      }

      hasUnvisitedNeighbor = true;
      visited.add(neighbor);
      currentPath.push(neighbor);

      this.dfs(graph, neighbor, currentPath, visited, routes);

      currentPath.pop();
      visited.delete(neighbor);
    }

    if (!hasUnvisitedNeighbor && currentPath.length > 1) {
      routes.push({
        id: generateRouteId(currentPath),
        path: [...currentPath],
      });
    }
  }

  async findRoutesFromNode(startNodeId: string): Promise<Route[]> {
    const graph = await this.repository.getGraph();

    if (!graph.hasNode(startNodeId)) {
      throw new NotFoundError('Node', startNodeId);
    }

    const routes: Route[] = [];
    const visited = new Set<string>([startNodeId]);

    this.dfs(graph, startNodeId, [startNodeId], visited, routes);

    return routes;
  }

  clearCache(): void {
    this.cachedRoutes = null;
  }
}
