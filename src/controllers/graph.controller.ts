import { Router, Request, Response, NextFunction } from 'express';
import { GraphService } from '../services/graph.service';

export function createGraphController(graphService: GraphService): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const graph = await graphService.getGraph();
      res.json({
        nodes: graph.nodes,
        edges: graph.edges,
        meta: {
          totalNodes: graph.nodes.length,
          totalEdges: graph.edges.length,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
