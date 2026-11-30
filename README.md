# Eissa AI Chat

واجهة محادثة عربية (RTL) مبنية بـ React + Vite ومربوطة بـ n8n AI Agent عبر Cloudflare Pages Functions.

## التشغيل المحلي
1. تثبيت الحزم:
   `npm install`
2. تشغيل السيرفر المحلي:
   `npm run dev`

## النشر على Cloudflare Pages
1. ارفع المجلد على مستودع GitHub.
2. في Cloudflare Dashboard اختر **Workers & Pages** > **Create** > **Pages** > **Connect to Git**.
3. اختر المستودع واضبط الإعدادات:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. من **Settings** > **Environment variables** أضف المتغير:
   - `N8N_CHAT_URL` = رابط الـ Chat Webhook من n8n.
