import { createApp } from './app';
import { config } from './config';

const app = createApp();

if (!config.isTest) {
  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
}

export default app;
