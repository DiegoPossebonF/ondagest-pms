/**
 * Monta o header `Content-Security-Policy` com um nonce por requisição.
 *
 * O nonce permite que os scripts gerados pelo Next.js (framework, bundles e
 * estilos inline) sejam autorizados via `'strict-dynamic'`, sem depender de
 * `'unsafe-inline'` para scripts — o que endurece a proteção contra XSS.
 *
 * Notas:
 * - `style-src 'unsafe-inline'` é necessário porque Radix, sonner e recharts
 *   aplicam estilos inline via atributos `style` (nonce não cobre atributos).
 * - `img-src` permite imagens do Supabase (logos/avatars) e `blob:`/`data:`
 *   (preview de upload).
 * - `connect-src` permite os beacons do Vercel Speed Insights.
 * - `'wasm-unsafe-eval'` é necessário para o `@react-pdf/renderer`, que usa
 *   WebAssembly (Yoga) ao gerar o PDF no navegador (voucher/recibo).
 * - Em desenvolvimento, `'unsafe-eval'` é liberado para o React Refresh.
 * - Sem `upgrade-insecure-requests` para não quebrar testes locais em HTTP.
 */
export function buildCsp(nonce: string, isDev: boolean): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    'https://va.vercel-scripts.com',
    "'wasm-unsafe-eval'",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(' ')

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://*.supabase.co",
    "font-src 'self' data:",
    "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com https://*.vercel-insights.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "worker-src 'self' blob:",
  ].join('; ')
}
