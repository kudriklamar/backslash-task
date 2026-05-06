import { RouteFilter } from './filter.interface';
import { Route } from '../models/route.model';
import { Graph } from '../models/graph.model';
import { ValidationError } from '../errors/app-error';

import { StartsWithPublicFilter } from './starts-with-public.filter';
import { EndsWithSinkFilter } from './ends-with-sink.filter';
import { HasVulnerabilityFilter } from './has-vulnerability.filter';

export interface FilterInfo {
  name: string;
  description: string;
}

export class FilterRegistry {
  private filters = new Map<string, RouteFilter>();

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    this.register(new StartsWithPublicFilter());
    this.register(new EndsWithSinkFilter());
    this.register(new HasVulnerabilityFilter());
  }

  register(filter: RouteFilter): void {
    if (this.filters.has(filter.name)) {
      throw new Error(`Filter already registered: ${filter.name}`);
    }
    this.filters.set(filter.name, filter);
  }

  get(name: string): RouteFilter | undefined {
    return this.filters.get(name);
  }

  has(name: string): boolean {
    return this.filters.has(name);
  }

  listAvailable(): FilterInfo[] {
    return Array.from(this.filters.values()).map(f => ({
      name: f.name,
      description: f.description,
    }));
  }

  applyFilters(routes: Route[], graph: Graph, filterNames: string[]): Route[] {
    if (filterNames.length === 0) {
      return routes;
    }

    const invalidFilters = this.validateFilterNames(filterNames);
    if (invalidFilters.length > 0) {
      throw new ValidationError('Invalid filters provided', {
        invalidFilters,
        availableFilters: this.listAvailable().map(f => f.name),
      });
    }

    const activeFilters = filterNames.map(name => this.filters.get(name)!);

    return routes.filter(route => {
      return activeFilters.every(f => f.apply(route, graph));
    });
  }

  validateFilterNames(names: string[]): string[] {
    const invalid: string[] = [];
    for (const name of names) {
      if (!this.filters.has(name)) {
        invalid.push(name);
      }
    }
    return invalid;
  }
}

export const filterRegistry = new FilterRegistry();
