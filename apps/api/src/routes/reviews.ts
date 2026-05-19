import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

export const reviewRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.post('/', async (request, reply) => {
    const body = z
      .object({
        orderId: z.string().uuid(),
        providerId: z.string().uuid(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().optional(),
      })
      .parse(request.body);

    const { data, error } = await supabaseAdmin
      .from('reviews')
      .insert({
        order_id: body.orderId,
        seeker_id: request.userContext.id,
        provider_id: body.providerId,
        rating: body.rating,
        comment: body.comment,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(201).send(data);
  });
};
