import fp from 'fastify-plugin';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { supabaseAdmin } from '../supabase.js';

export const authPlugin = fp(async (app) => {
  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      return reply.unauthorized('Bearer token gerekli.');
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      return reply.unauthorized('Geçersiz oturum.');
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, role')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      return reply.forbidden('Profil tamamlanmamış.');
    }

    request.userContext = {
      id: profile.id,
      role: profile.role,
    };
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
  }
}
