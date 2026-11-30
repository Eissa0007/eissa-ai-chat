const SESSION_KEY = 'eissa_ai_session_id';
const MESSAGES_KEY = 'eissa_ai_messages';

// رابط الاحتياطي في حالة التشغيل المحلي بـ vite dev بدون wrangler
const FALLBACK_N8N_URL =
  import.meta.env.VITE_N8N_CHAT_URL ||
  'https://new-eissa-my-n8n-automation.hf.space/webhook/e5616171-e3b5-4c39-81d4-67409f9fa60a/chat';

export function getSessionId() {
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function resetSession() {
  const newId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  localStorage.setItem(SESSION_KEY, newId);
  localStorage.removeItem(MESSAGES_KEY);
  return newId;
}

export function loadSavedMessages() {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveMessages(messages) {
  try {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  } catch {
    // تجاهل أخطاء التخزين إن امتلأت الذاكرة
  }
}

export async function sendMessageToAgent(chatInput) {
  const sessionId = getSessionId();

  // في بيئة الإنتاج على Cloudflare نستخدم /api/chat
  const isLocalDev = import.meta.env.DEV;
  const endpoint = isLocalDev ? FALLBACK_N8N_URL : '/api/chat';

  const payload = isLocalDev
    ? { action: 'sendMessage', chatInput, sessionId }
    : { chatInput, sessionId };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`خطأ في الاتصال (${response.status})`);
  }

  const data = await response.json();
  return (
    data.output ||
    data.text ||
    (Array.isArray(data) && data[0]?.output) ||
    'لم يتم استلام رد.'
  );
}
