export const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const KEY = 'fieldmarket.session.v2';
export function getSession() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
export function saveSession(session) {
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
}
export async function request(path, options = {}) {
  const session = getSession();
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}), ...options.headers };
  let response;
  try { response = await fetch(API + path, { ...options, headers }); }
  catch { throw new Error('Cannot reach the marketplace server. Start the Spring Boot API on port 8080.'); }
  if (!response.ok) {
    let data = {};
    try { data = await response.json(); } catch {}
    const error = new Error(data.message || data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return options.raw ? response : response.json();
}
export const send = (path, method, body) => request(path, { method, body: JSON.stringify(body) });
export async function downloadReport(from, to) {
  const response = await request(`/me/reports/sales.csv?from=${from}&to=${to}`, { raw: true });
  const url = URL.createObjectURL(await response.blob());
  const a = document.createElement('a');
  a.href = url; a.download = 'fieldmarket-sales.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let razorpayScript;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  if (!razorpayScript) razorpayScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => { razorpayScript = null; script.remove(); reject(new Error('Payment window could not load.')); };
    document.head.appendChild(script);
  });
  return razorpayScript;
}
export async function payForOrder(orderCode) {
  const payment = await send('/payments/checkout', 'POST', { orderCode });
  if (payment.mode === 'demo' || payment.mode === 'complete') return;
  await loadRazorpay();
  await new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: payment.keyId, amount: payment.amount, currency: payment.currency,
      order_id: payment.providerOrderId, name: 'Fieldmarket',
      handler: async result => {
        try {
          await send('/payments/verify', 'POST', { orderCode, providerOrderId: result.razorpay_order_id,
            paymentId: result.razorpay_payment_id, signature: result.razorpay_signature });
          resolve();
        } catch (error) { reject(error); }
      },
      modal: { ondismiss: () => reject(new Error('Payment window closed. You can retry from My orders.')) },
    });
    checkout.on('payment.failed', () => reject(new Error('Payment failed. Retry from My orders.')));
    checkout.open();
  });
}
