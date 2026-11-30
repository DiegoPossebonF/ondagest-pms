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
 * - `img-src` permite imagens do Supabase (logos/avatars), do Google
 *   (avatar `lh3.googleusercontent.com` do login OAuth) e `blob:`/`data:`
 *   (preview de upload).
 * - `connect-src` permite os beacons do Vercel Speed Insights, o `fetch` das
 *   imagens do Supabase (logo no PDF) e `data:` (módulo WASM do Yoga, carregado
 *   como data URL pelo `@react-pdf/renderer`).
 * - `'wasm-unsafe-eval'` é necessário para o `@react-pdf/renderer`, que usa
 *   WebAssembly (Yoga) ao gerar o PDF no navegador (voucher/recibo).
 * - `frame-src 'self' blob:` é necessário para o `PDFViewer`, que renderiza o
 *   PDF num iframe com `src` `blob:`.
 * - `https://vercel.live` (frame) e `use.typekit.net`/`p.typekit.net` (fontes
 *   Adobe Typekit) permitem o toolbar de preview da Vercel (apenas ambiente
 *   Preview; inócuo em produção).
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
    "img-src 'self' blob: data: https://*.supabase.co https://*.googleusercontent.com",
    "font-src 'self' data: https://vercel.live https://use.typekit.net https://p.typekit.net",
    "connect-src 'self' data: https://va.vercel-scripts.com https://vitals.vercel-insights.com https://*.vercel-insights.com https://*.supabase.co",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "frame-src 'self' blob: https://vercel.live",
    "worker-src 'self' blob:",
  ].join('; ')
}
