import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { supabaseAdmin } from '../supabase.js';

const PROOFS_BUCKET = 'proofs';

export const proofRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  // İstemcinin kanıt dosyasını doğrudan Storage'a yükleyebilmesi için imzalı URL üretir.
  // Bucket private kalır; RLS politikası yazmaya gerek kalmaz.
  app.post('/:id/proof-upload-url', async (request) => {
    if (request.userContext.role !== 'provider') {
      throw app.httpErrors.forbidden('Provider rolü gerekli.');
    }

    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const body = z
      .object({ fileName: z.string().min(1).default('proof') })
      .parse(request.body ?? {});

    const safeName = body.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${params.id}/${randomUUID()}-${safeName}`;

    const { data, error } = await supabaseAdmin.storage
      .from(PROOFS_BUCKET)
      .createSignedUploadUrl(path);

    if (error) throw app.httpErrors.internalServerError(error.message);
    return { path: data.path, token: data.token, signedUrl: data.signedUrl };
  });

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
