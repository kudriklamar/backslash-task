import { Node } from './node.model';
import { Edge } from './edge.model';

export interface Route {
  id: string;
  path: string[];
}

export interface RouteWithMetadata extends Route {
  metadata: {
    startsWithPublic: boolean;
    endsWithSink: boolean;
    hasVulnerability: boolean;
    vulnerableNodes: string[];
  };
}

export interface GraphResponse {
  nodes: Node[];
  edges: Edge[];
  routes: Route[];
  meta: {
    totalNodes: number;
    totalEdges: number;
    totalRoutes: number;
    filtersApplied: string[];
  };
}

export function generateRouteId(path: string[]): string {
  return `${path.join('->')}`;
}
