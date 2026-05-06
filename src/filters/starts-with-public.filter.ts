import { RouteFilter } from './filter.interface';
import { Route } from '../models/route.model';
import { Graph } from '../models/graph.model';
import { isPublicExposed } from '../models/node.model';

export class StartsWithPublicFilter implements RouteFilter {
  readonly name = 'startsWithPublic';
  readonly description = 'Routes that start from a publicly exposed service';
  
  apply(route: Route, graph: Graph): boolean {
    if (route.path.length === 0) {
      return false;
    }
    
    const firstNodeName = route.path[0];
    const firstNode = graph.getNode(firstNodeName);
    
    if (!firstNode) {
      return false;
    }
    
    return isPublicExposed(firstNode);
  }
}
