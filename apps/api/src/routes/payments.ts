import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

export const paymentRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', async (request, reply) => {
    if (request.url.endsWith('/callback')) return;
    return app.authenticate(request, reply);
  });

  app.post('/checkout', async (request, reply) => {
    const body = z.object({ orderId: z.string().uuid() }).parse(request.body);
    const conversationId = randomUUID();

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', body.orderId)
      .eq('seeker_id', request.userContext.id)
      .single();

    if (orderError || !order) throw app.httpErrors.notFound('Talep bulunamadı.');

    const { data, error } = await supabaseAdmin
      .from('payments')
      .insert({
        order_id: body.orderId,
        iyzico_conversation_id: conversationId,
        status: 'pending',
        amount_kurus: order.total_kurus,
      })
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);

    return reply.code(201).send({
      payment: data,
      checkoutUrl: null,
      message: 'iyzico checkout entegrasyonu için sandbox anahtarları bağlanacak.',
    });
  });

  app.post('/callback', async (request, reply) => {
    const body = z
      .object({
        conversationId: z.string(),
        paymentId: z.string().optional(),
        status: z.string(),
        rawPayload: z.record(z.unknown()).optional(),
      })
      .parse(request.body);

    const paid = body.status.toLowerCase() === 'success';
    const { data: payment, error } = await supabaseAdmin
      .from('payments')
      .update({
        status: paid ? 'paid' : 'failed',
        iyzico_payment_id: body.paymentId,
        raw_payload: body.rawPayload ?? body,
      })
      .eq('iyzico_conversation_id', body.conversationId)
      .select()
      .single();

    if (error) throw app.httpErrors.internalServerError(error.message);

    if (paid) {
      await supabaseAdmin.from('orders').update({ status: 'open' }).eq('id', payment.order_id);
    }

    return reply.send({ ok: true });
  });
};
