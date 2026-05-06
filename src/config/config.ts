import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const DataSourceTypeSchema = z.enum(['json-file']);

const ConfigSchema = z.object({
  port: z.coerce.number().default(3000),
  dataSource: z.object({
    type: DataSourceTypeSchema.default('json-file'),
    filePath: z.string().default('./data/graph.json'),
  }),
});

export type DataSourceType = z.infer<typeof DataSourceTypeSchema>;

export interface DataSourceConfig {
  type: DataSourceType;
  filePath: string;
}

export interface Config {
  port: number;
  dataSource: DataSourceConfig;
}

function loadConfig(): Config {
  const rawConfig = {
    port: process.env.PORT,
    dataSource: {
      type: process.env.DATA_SOURCE_TYPE,
      filePath: process.env.DATA_SOURCE_FILE,
    },
  };
  
  return ConfigSchema.parse(rawConfig);
}

export const config = loadConfig();
