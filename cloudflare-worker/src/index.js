import { neon } from '@neondatabase/serverless';

const buildCorsHeaders = (origin = '*') => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
});

const jsonResponse = (data, status = 200, origin = '*') =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(origin),
    },
  });

const withCors = (response, origin = '*') => {
  const headers = new Headers(response.headers);
  const corsHeaders = buildCorsHeaders(origin);
  Object.entries(corsHeaders).forEach(([key, value]) => headers.set(key, value));
  return new Response(response.body, { status: response.status, headers });
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: buildCorsHeaders(origin) });
    }

    if (url.pathname === '/health') {
      return jsonResponse({ ok: true, runtime: 'cloudflare-worker' }, 200, origin);
    }

    if (url.pathname === '/db/ping') {
      if (!env.DATABASE_URL) {
        return jsonResponse({ ok: false, message: 'Thiếu DATABASE_URL' }, 500, origin);
      }
      try {
        const sql = neon(env.DATABASE_URL);
        const rows = await sql`select now() as now`;
        return jsonResponse({ ok: true, now: rows[0]?.now || null }, 200, origin);
      } catch (error) {
        return jsonResponse(
          { ok: false, message: 'Kết nối Neon thất bại', detail: String(error?.message || error) },
          500,
          origin,
        );
      }
    }

    if (url.pathname.startsWith('/api/')) {
      if (!env.BACKEND_ORIGIN) {
        return jsonResponse({ ok: false, message: 'Thiếu BACKEND_ORIGIN' }, 500, origin);
      }
      const targetPath = url.pathname.replace(/^\/api/, '') || '/';
      const targetUrl = new URL(targetPath + url.search, env.BACKEND_ORIGIN);
      const headers = new Headers(request.headers);
      headers.delete('host');

      const upstream = await fetch(targetUrl.toString(), {
        method: request.method,
        headers,
        body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
        redirect: 'follow',
      });
      return withCors(upstream, origin);
    }

    if (env.FRONTEND_ORIGIN) {
      const assetUrl = new URL(url.pathname + url.search, env.FRONTEND_ORIGIN);
      const pageResponse = await fetch(assetUrl.toString(), {
        method: 'GET',
        redirect: 'follow',
      });
      if (pageResponse.status !== 404) {
        return pageResponse;
      }
      const fallbackResponse = await fetch(new URL('/', env.FRONTEND_ORIGIN).toString(), {
        method: 'GET',
        redirect: 'follow',
      });
      return fallbackResponse;
    }

    return jsonResponse(
      { ok: false, message: 'Not Found. Thiếu FRONTEND_ORIGIN để hiển thị giao diện FE.' },
      404,
      origin,
    );
  },
};
