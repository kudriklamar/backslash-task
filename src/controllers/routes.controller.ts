import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { RouteFinderService } from '../services/route-finder.service';
import { GraphRepository } from '../repositories/graph-repository.interface';
import { filterRegistry } from '../filters/filter.registry';
import { GraphResponse } from '../models/route.model';
import { Node } from '../models/node.model';
import { Edge } from '../models/edge.model';
import { Route } from '../models/route.model';

const QuerySchema = z.object({
  filters: z.string().optional(),
});

export function createRoutesController(
  repository: GraphRepository,
  routeFinderService: RouteFinderService
): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = QuerySchema.parse(req.query);
      const filterNames = query.filters
        ? query.filters.split(',').map(f => f.trim()).filter(Boolean)
        : [];

      const graph = await repository.getGraph();
      const allRoutes = await routeFinderService.findAllRoutes();

      const filteredRoutes = filterRegistry.applyFilters(
        allRoutes,
        graph,
        filterNames
      );

      const { nodes, edges } = extractSubgraph(filteredRoutes, graph);

      const response: GraphResponse = {
        nodes,
        edges,
        routes: filteredRoutes,
        meta: {
          totalNodes: nodes.length,
          totalEdges: edges.length,
          totalRoutes: filteredRoutes.length,
          filtersApplied: filterNames,
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

function extractSubgraph(
  routes: Route[],
  graph: { getNode: (name: string) => Node | undefined; edges: Edge[] }
): { nodes: Node[]; edges: Edge[] } {
  const nodeNames = new Set<string>();
  const edgePairs = new Set<string>();

  for (const route of routes) {
    for (let i = 0; i < route.path.length; i++) {
      nodeNames.add(route.path[i]);

      if (i < route.path.length - 1) {
        const edgeKey = `${route.path[i]}->${route.path[i + 1]}`;
        edgePairs.add(edgeKey);
      }
    }
  }

  const nodes: Node[] = [];
  for (const name of nodeNames) {
    const node = graph.getNode(name);
    if (node) {
      nodes.push(node);
    }
  }

  const edges: Edge[] = [];
  for (const pair of edgePairs) {
    const [from, to] = pair.split('->');
    edges.push({ from, to });
  }

  return { nodes, edges };
}
