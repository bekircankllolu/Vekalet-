import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

const registerSchema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().min(2),
  phone: z.string().min(10),
  role: z.enum(['seeker', 'provider', 'admin']),
  consentKvkk: z.boolean(),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);

    if (!body.consentKvkk) {
      return reply.badRequest('KVKK açık rızası gereklidir.');
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: body.userId,
        full_name: body.fullName,
        phone: body.phone,
        role: body.role,
        consent_kvkk_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return reply.internalServerError(error.message);
    }

    if (body.role === 'provider') {
      await supabaseAdmin.from('provider_profiles').insert({ user_id: body.userId });
    }

    return reply.code(201).send(data);
  });

  app.post('/complete-profile', { preHandler: app.authenticate }, async (request) => {
    const schema = z.object({
      fullName: z.string().min(2).optional(),
      role: z.enum(['seeker', 'provider']).optional(),
    });
    const body = schema.parse(request.body);

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({
        full_name: body.fullName,
        role: body.role,
      })
      .eq('id', request.userContext.id)
      .select()
      .single();

    if (error) {
      throw app.httpErrors.internalServerError(error.message);
    }

    return data;
  });
};
