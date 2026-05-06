import { createApp } from './app';
import { config } from './config/config';

async function main(): Promise<void> {
  const app = createApp();

  app.listen(config.port, () => {
    console.log(`Server started on port ${config.port}`);
    console.log(`Data source: ${config.dataSource.type} (${config.dataSource.filePath})`);
    console.log(`Cache enabled: ${config.dataSource.type === 'json-file'}`);
    console.log('');
    console.log('Available endpoints:');
    console.log('  GET /api/routes    - Query routes (with filters)');
    console.log('  GET /api/filters   - List available filters');
    console.log('  GET /api/graph     - Full graph data');
  });
}

main().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
