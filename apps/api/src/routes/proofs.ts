import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

export const proofRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.post('/:id/proofs', async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const body = z
      .object({
        mediaType: z.enum(['photo', 'video']),
        storagePath: z.string().min(1),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
      })
      .parse(request.body);

    const { data, error } = await supabaseAdmin
      .from('order_proofs')
      .insert({
        order_id: params.id,
        provider_id: request.userContext.id,
        media_type: body.mediaType,
        storage_path: body.storagePath,
        latitude: body.latitude,
        longitude: body.longitude,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(201).send(data);
  });
};
