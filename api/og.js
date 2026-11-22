// GET /result/{id}/card.png  ->  the 1200x630 share image for one saved result.
const { readId, siteOrigin, fetchResult, send } = require('./_lib');
const { renderCardPng } = require('./_card');

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'text/plain', 'Method not allowed', 'no-store');
  const id = readId(req);
  if (!id) return send(res, 404, 'text/plain', 'Result not found', 'public, s-maxage=60');
  let result;
  try {
    result = await fetchResult(id);
  } catch (e) {
    return send(res, 503, 'text/plain', 'Temporarily unavailable', 'no-store');
  }
  if (!result) return send(res, 404, 'text/plain', 'Result not found', 'public, s-maxage=60');
  const host = new URL(siteOrigin(req)).host;
  try {
    const png = renderCardPng(result, host);
    return send(res, 200, 'image/png', png, 'public, max-age=60, s-maxage=300, stale-while-revalidate=300');
  } catch (e) {
    return send(res, 500, 'text/plain', 'Could not draw the image', 'no-store');
  }
};
