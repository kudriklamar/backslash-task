import { Route } from '../models/route.model';
import { Graph } from '../models/graph.model';

export interface RouteFilter {
  readonly name: string;
  readonly description: string;
  
  apply(route: Route, graph: Graph): boolean;
}
