import { RouteFilter } from './filter.interface';
import { Route } from '../models/route.model';
import { Graph } from '../models/graph.model';
import { isSinkNode } from '../models/node.model';

export class EndsWithSinkFilter implements RouteFilter {
  readonly name = 'endsWithSink';
  readonly description = 'Routes that end at a sink node (RDS)';
  
  apply(route: Route, graph: Graph): boolean {
    if (route.path.length === 0) {
      return false;
    }
    
    const lastNodeName = route.path[route.path.length - 1];
    const lastNode = graph.getNode(lastNodeName);
    
    if (!lastNode) {
      return false;
    }
    
    return isSinkNode(lastNode);
  }
}
