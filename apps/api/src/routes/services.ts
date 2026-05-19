import type { FastifyPluginAsync } from 'fastify';
import { supabaseAdmin } from '../supabase.js';

export const serviceRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    const [{ data: services, error: servicesError }, { data: addons, error: addonsError }] =
      await Promise.all([
        supabaseAdmin.from('services').select('*').eq('is_active', true).order('base_price_kurus'),
        supabaseAdmin.from('service_addons').select('*').eq('is_active', true).order('price_kurus'),
      ]);

    if (servicesError) throw app.httpErrors.internalServerError(servicesError.message);
    if (addonsError) throw app.httpErrors.internalServerError(addonsError.message);

    return { services, addons };
  });
};
