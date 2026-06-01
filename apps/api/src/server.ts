import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import sensible from '@fastify/sensible';
import Fastify from 'fastify';
import { config } from './config.js';
import { authPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.js';
import { graveRoutes } from './routes/graves.js';
import { orderRoutes } from './routes/orders.js';
import { paymentRoutes } from './routes/payments.js';
import { proofRoutes } from './routes/proofs.js';
import { providerRoutes } from './routes/providers.js';
import { pushTokenRoutes } from './routes/pushTokens.js';
import { reviewRoutes } from './routes/reviews.js';
import { serviceRoutes } from './routes/services.js';

const app = Fastify({
  logger: {
    level: config.NODE_ENV === 'production' ? 'info' : 'debug',
  },
});

await app.register(cors, { origin: true });
await app.register(sensible);
await app.register(jwt, { secret: config.JWT_SECRET });
await app.register(multipart);
await app.register(authPlugin);

app.get('/health', async () => ({ ok: true, service: 'mezarbakim-api' }));

await app.register(authRoutes, { prefix: '/auth' });
await app.register(graveRoutes, { prefix: '/graves' });
await app.register(serviceRoutes, { prefix: '/services' });
await app.register(providerRoutes, { prefix: '/providers' });
await app.register(orderRoutes, { prefix: '/orders' });
await app.register(proofRoutes, { prefix: '/orders' });
await app.register(paymentRoutes, { prefix: '/payments' });
await app.register(reviewRoutes, { prefix: '/reviews' });
await app.register(pushTokenRoutes, { prefix: '/push-tokens' });

await app.listen({ port: config.PORT, host: '0.0.0.0' });
