import 'fastify';
import type { UserRole } from '@mezarbakim/shared-types';

declare module 'fastify' {
  interface FastifyRequest {
    userContext: {
      id: string;
      role: UserRole;
    };
  }
}
