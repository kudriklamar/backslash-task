import express, { Express, Request, Response, NextFunction } from 'express';
import { config } from './config/config';
import { RepositoryFactory } from './repositories/repository.factory';
import { GraphService } from './services/graph.service';
import { RouteFinderService } from './services/route-finder.service';
import { createRoutesController } from './controllers/routes.controller';
import { createFiltersController } from './controllers/filters.controller';
import { createGraphController } from './controllers/graph.controller';
import { errorHandler } from './middleware/error-handler';

export function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });

  const repository = RepositoryFactory.create(config.dataSource);
  const graphService = new GraphService(repository);
  
  const enableCache = config.dataSource.type === 'json-file';
  const routeFinderService = new RouteFinderService(repository, { enableCache });

  app.use('/api/routes', createRoutesController(repository, routeFinderService));
  app.use('/api/filters', createFiltersController());
  app.use('/api/graph', createGraphController(graphService));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint not found',
      },
    });
  });

  app.use(errorHandler);

  return app;
}
