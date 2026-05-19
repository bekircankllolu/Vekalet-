import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

export const pushTokenRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.post('/', async (request, reply) => {
    const body = z
      .object({
        expoPushToken: z.string().min(10),
        platform: z.string().optional(),
      })
      .parse(request.body);

    const { data, error } = await supabaseAdmin
      .from('push_tokens')
      .upsert(
        {
          user_id: request.userContext.id,
          expo_push_token: body.expoPushToken,
          platform: body.platform,
        },
        { onConflict: 'expo_push_token' },
      )
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(201).send(data);
  });
};
