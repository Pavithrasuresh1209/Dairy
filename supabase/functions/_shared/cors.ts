// ALLOWED_ORIGIN: set this Edge Function secret to your production domain
// (e.g. https://pavis-little-book.netlify.app) to lock down CORS.
// Falls back to '*' when unset so local development still works.
const ALLOWED_ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? '*'

export const corsHeaders = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
}
