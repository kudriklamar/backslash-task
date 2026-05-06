import { Router, Request, Response } from 'express';
import { filterRegistry } from '../filters/filter.registry';

export function createFiltersController(): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const filters = filterRegistry.listAvailable();
    res.json({
      filters,
      usage: {
        description: 'Use filter names in the /api/routes endpoint',
        example: '/api/routes?filters=startsWithPublic,endsWithSink',
      },
    });
  });

  return router;
}
