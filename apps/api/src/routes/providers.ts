import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

const serviceAreaSchema = z.object({
  city: z.string().min(2),
  district: z.string().optional(),
  cemeteryName: z.string().optional(),
});

export const providerRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.get('/service-areas', async (request) => {
    if (request.userContext.role !== 'provider') {
      throw app.httpErrors.forbidden('Provider rolü gerekli.');
    }

    const { data, error } = await supabaseAdmin
      .from('provider_service_areas')
      .select('*')
      .eq('provider_id', request.userContext.id)
      .order('created_at', { ascending: false });

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  });

  app.post('/service-areas', async (request, reply) => {
    if (request.userContext.role !== 'provider') {
      throw app.httpErrors.forbidden('Provider rolü gerekli.');
    }

    const body = serviceAreaSchema.parse(request.body);
    const { data, error } = await supabaseAdmin
      .from('provider_service_areas')
      .insert({
        provider_id: request.userContext.id,
        city: body.city,
        district: body.district,
        cemetery_name: body.cemeteryName,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(201).send(data);
  });

  app.delete('/service-areas/:id', async (request, reply) => {
    if (request.userContext.role !== 'provider') {
      throw app.httpErrors.forbidden('Provider rolü gerekli.');
    }

    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const { error } = await supabaseAdmin
      .from('provider_service_areas')
      .delete()
      .eq('id', params.id)
      .eq('provider_id', request.userContext.id);

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(204).send();
  });
};
