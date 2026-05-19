import { calculatePrice, type OrderStatus } from '@mezarbakim/shared-types';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

const createOrderSchema = z.object({
  graveId: z.string().uuid(),
  scheduledStartAt: z.string().datetime(),
  scheduledEndAt: z.string().datetime(),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        serviceId: z.string().uuid(),
        quantity: z.number().int().positive().default(1),
        addonIds: z.array(z.string().uuid()).default([]),
      }),
    )
    .min(1),
});

export const orderRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.get('/', async (request) => {
    const column = request.userContext.role === 'provider' ? 'provider_id' : 'seeker_id';
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, graves(*), order_items(*), order_proofs(*)')
      .eq(column, request.userContext.id)
      .order('created_at', { ascending: false });

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  });

  app.get('/nearby', async (request) => {
    if (request.userContext.role !== 'provider') {
      throw app.httpErrors.forbidden('Provider rolü gerekli.');
    }

    const { data: areas, error: areasError } = await supabaseAdmin
      .from('provider_service_areas')
      .select('city, district, cemetery_name')
      .eq('provider_id', request.userContext.id);

    if (areasError) throw app.httpErrors.internalServerError(areasError.message);

    const cities = [...new Set((areas ?? []).map((area) => area.city))];
    if (cities.length === 0) return [];

    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, graves!inner(*)')
      .eq('status', 'open')
      .in('graves.city', cities)
      .order('scheduled_start_at');

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  });

  app.get('/:id', async (request) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, graves(*), order_items(*), order_proofs(*), reviews(*)')
      .eq('id', params.id)
      .single();

    if (error) throw app.httpErrors.notFound(error.message);
    return data;
  });

  app.post('/', async (request, reply) => {
    const body = createOrderSchema.parse(request.body);

    const serviceIds = body.items.map((item) => item.serviceId);
    const addonIds = body.items.flatMap((item) => item.addonIds);

    const [{ data: services }, { data: addons }] = await Promise.all([
      supabaseAdmin.from('services').select('*').in('id', serviceIds),
      addonIds.length > 0
        ? supabaseAdmin.from('service_addons').select('*').in('id', addonIds)
        : Promise.resolve({ data: [] }),
    ]);

    const subtotalKurus = body.items.reduce((sum, item) => {
      const service = services?.find((entry) => entry.id === item.serviceId);
      const addonTotal = (addons ?? [])
        .filter((addon) => item.addonIds.includes(addon.id))
        .reduce((addonSum, addon) => addonSum + addon.price_kurus, 0);

      if (!service) throw app.httpErrors.badRequest('Geçersiz hizmet seçimi.');
      return sum + (service.base_price_kurus + addonTotal) * item.quantity;
    }, 0);

    const price = calculatePrice(subtotalKurus);
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .insert({
        seeker_id: request.userContext.id,
        grave_id: body.graveId,
        scheduled_start_at: body.scheduledStartAt,
        scheduled_end_at: body.scheduledEndAt,
        note: body.note,
        subtotal_kurus: price.subtotalKurus,
        platform_fee_kurus: price.platformFeeKurus,
        total_kurus: price.totalKurus,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);

    await supabaseAdmin.from('order_items').insert(
      body.items.map((item) => {
        const service = services?.find((entry) => entry.id === item.serviceId);
        const itemAddons = (addons ?? []).filter((addon) => item.addonIds.includes(addon.id));
        return {
          order_id: order.id,
          service_id: item.serviceId,
          quantity: item.quantity,
          unit_price_kurus: service?.base_price_kurus ?? 0,
          addon_snapshot: itemAddons,
        };
      }),
    );

    return reply.code(201).send(order);
  });

  app.patch('/:id/accept', async (request) => updateOrderStatus(request, 'accepted'));
  app.patch('/:id/start', async (request) => updateOrderStatus(request, 'in_progress'));
  app.patch('/:id/complete', async (request) => updateOrderStatus(request, 'completed'));
  app.patch('/:id/confirm', async (request) => updateOrderStatus(request, 'confirmed'));
  app.patch('/:id/cancel', async (request) => updateOrderStatus(request, 'cancelled'));

  async function updateOrderStatus(request: FastifyRequest, status: OrderStatus) {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const update: Record<string, unknown> = { status };

    if (status === 'accepted') {
      update.provider_id = request.userContext.id;
      update.accepted_at = new Date().toISOString();
    }
    if (status === 'in_progress') update.started_at = new Date().toISOString();
    if (status === 'completed') {
      update.completed_at = new Date().toISOString();
      update.auto_confirm_at = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    }
    if (status === 'confirmed') update.confirmed_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(update)
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);
    return data;
  }
};
