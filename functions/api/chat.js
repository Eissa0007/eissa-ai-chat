export async function onRequestPost(context) {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  try {
    const body = await request.json();
    const { chatInput, sessionId } = body;

    if (!chatInput || !chatInput.trim()) {
      return new Response(
        JSON.stringify({ error: 'الرسالة فارغة' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // يستخدم متغير البيئة N8N_CHAT_URL إن وُجد، وإلا يستخدم الرابط المباشر
    const n8nUrl =
      env.N8N_CHAT_URL ||
      'https://new-eissa-my-n8n-automation.hf.space/webhook/e5616171-e3b5-4c39-81d4-67409f9fa60a/chat';

    const n8nResponse = await fetch(n8nUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'sendMessage',
        chatInput: chatInput.trim(),
        sessionId: sessionId || 'default-session',
      }),
    });

    if (!n8nResponse.ok) {
      const errorText = await n8nResponse.text();
      return new Response(
        JSON.stringify({ error: 'فشل الاتصال بخادم الذكاء الاصطناعي', details: errorText }),
        { status: n8nResponse.status, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const data = await n8nResponse.json();

    // استخراج الرد من حقل output الخاص بـ n8n AI Agent
    const reply =
      data.output ||
      data.text ||
      data.response ||
      (Array.isArray(data) && data[0]?.output) ||
      'تم استلام الرسالة ولكن لم يصل رد نصي.';

    return new Response(
      JSON.stringify({ output: reply, sessionId }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'حدث خطأ داخلي في الخادم', message: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
