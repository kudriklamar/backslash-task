import { GraphRepository } from './graph-repository.interface';
import { JsonFileRepository } from './json-file.repository';
import { DataSourceConfig, DataSourceType } from '../config/config';

export class RepositoryFactory {
  static create(config: DataSourceConfig): GraphRepository {
    const creators: Record<DataSourceType, () => GraphRepository> = {
      'json-file': () => new JsonFileRepository(config.filePath),
    };
    
    const creator = creators[config.type];
    if (!creator) {
      throw new Error(`Unknown data source type: ${config.type}`);
    }
    
    return creator();
  }
}
