// Netlify Function: Server-side OneSignal notification scheduler
// Kein CORS Problem weil es vom Server läuft!

exports.handler = async (event, context) => {
  if(event.httpMethod !== 'POST'){
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const ONESIGNAL_APP_ID   = 'f3785bb3-a2fe-46b2-b158-2a62bcad3735';
  const ONESIGNAL_REST_KEY = 'efnfuehakux65mm7ss57ez7oj';

  let body;
  try { body = JSON.parse(event.body); }
  catch(e){ return { statusCode: 400, body: 'Invalid JSON' }; }

  const { playerId, title, message, sendAfter } = body;
  if(!playerId || !title || !message){
    return { statusCode: 400, body: 'Missing fields: playerId, title, message' };
  }

  const payload = {
    app_id: ONESIGNAL_APP_ID,
    include_subscription_ids: [playerId],
    headings:  { en: title, de: title, pl: title },
    contents:  { en: message, de: message, pl: message },
    url:       'https://malynho.netlify.app',
    chrome_web_icon: 'https://malynho.netlify.app/icon-192.png',
    firefox_icon:    'https://malynho.netlify.app/icon-192.png',
    web_push_topic:  'calendar',
    priority: 10,
    ttl: 86400,
  };

  // Schedule for future if sendAfter provided (ISO string)
  if(sendAfter) payload.send_after = sendAfter;

  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Basic ${ONESIGNAL_REST_KEY}`,
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    console.log('OneSignal response:', result);

    if(result.errors){
      return { statusCode: 400, body: JSON.stringify(result) };
    }
    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ ok: true, id: result.id })
    };
  } catch(e){
    console.error('OneSignal error:', e);
    return { statusCode: 500, body: e.message };
  }
};
