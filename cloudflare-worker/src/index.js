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

    if (url.pathname === '/' || url.pathname === '') {
      if (env.FRONTEND_ORIGIN) {
        return Response.redirect(new URL('/', env.FRONTEND_ORIGIN).toString(), 302);
      }
      return jsonResponse(
        {
          ok: true,
          message: 'Worker đang chạy. Cấu hình FRONTEND_ORIGIN để tự redirect về trang web.',
        },
        200,
        origin,
      );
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

    return jsonResponse({ ok: false, message: 'Not Found' }, 404, origin);
  },
};
