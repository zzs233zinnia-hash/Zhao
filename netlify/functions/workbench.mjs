import { getStore } from '@netlify/blobs';
import worker, { recordsApi } from '../../dist/server/index.js';
import { familyStore } from '../../family-store.mjs';

export const config = { path: ['/api', '/api/reference-prices'] };
export default async function workbench(request) {
  try {
    if (new URL(request.url).pathname === '/api/reference-prices') return await worker.fetch(request, {});
    const blobs = getStore({ name: 'family-renovation', consistency: 'strong' });
    return await recordsApi(request, familyStore(blobs));
  } catch {
    return Response.json({ error: '暂时无法连接共享记录，请稍后重试。' }, { status: 503 });
  }
}
