import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

const graveSchema = z.object({
  cemeteryName: z.string().min(2),
  city: z.string().min(2),
  district: z.string().optional(),
  section: z.string().optional(),
  description: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const graveRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.get('/', async (request) => {
    const { data, error } = await supabaseAdmin
      .from('graves')
      .select('*')
      .eq('seeker_id', request.userContext.id)
      .order('created_at', { ascending: false });

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  });

  app.post('/', async (request, reply) => {
    const body = graveSchema.parse(request.body);
    const { data, error } = await supabaseAdmin
      .from('graves')
      .insert({
        seeker_id: request.userContext.id,
        cemetery_name: body.cemeteryName,
        city: body.city,
        district: body.district,
        section: body.section,
        description: body.description,
        latitude: body.latitude,
        longitude: body.longitude,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(201).send(data);
  });

  app.put('/:id', async (request) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const body = graveSchema.partial().parse(request.body);

    const { data, error } = await supabaseAdmin
      .from('graves')
      .update({
        cemetery_name: body.cemeteryName,
        city: body.city,
        district: body.district,
        section: body.section,
        description: body.description,
        latitude: body.latitude,
        longitude: body.longitude,
      })
      .eq('id', params.id)
      .eq('seeker_id', request.userContext.id)
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  });

  app.delete('/:id', async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const { error } = await supabaseAdmin
      .from('graves')
      .delete()
      .eq('id', params.id)
      .eq('seeker_id', request.userContext.id);

    if (error) throw app.httpErrors.internalServerError(error.message);
    return reply.code(204).send();
  });
};
