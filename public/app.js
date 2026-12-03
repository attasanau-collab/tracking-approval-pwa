// ระบบสร้างเสียงแจ้งเตือนผ่าน Web Audio API (ไม่ต้องพึ่งไฟล์ mp3 ภายนอก)
function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [587.33, 880, 1174.66]; // D5 -> A5 -> D6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.35, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.45);
    });
  } catch (e) {
    console.warn('Audio play blocked until user interaction:', e);
  }
}

// ลงทะเบียน Service Worker สำหรับ Background Push Notification
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    } catch (err) {
      console.error('SW registration failed:', err);
    }
  }
  return null;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// ขอสิทธิ์ Push Notification และส่ง Subscription ไปเก็บที่ Serverless API
async function subscribeUserToPush(username) {
  playAlertChime(); // ปลดล็อกเสียงบนมือถือทันทีเมื่อผู้ใช้กดปุ่ม

  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    alert(t('notify_unsupported'));
    return false;
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    alert('กรุณากดอนุญาต (Allow) การแจ้งเตือนบนเบราว์เซอร์');
    return false;
  }

  const reg = await registerServiceWorker();
  if (!reg) return false;

  try {
    // ดึง Public VAPID Key จาก Backend
    const keyRes = await fetch('/api/push?action=vapidPublicKey');
    const { publicKey } = await keyRes.json();

    let subscription = await reg.pushManager.getSubscription();
    if (!subscription && publicKey) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }

    if (subscription) {
      await fetch('/api/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'subscribe',
          username: username || 'user01',
          subscription
        })
      });
    }
    localStorage.setItem('push_subscribed', 'true');
    return true;
  } catch (err) {
    console.error('Push subscribe error:', err);
    // Fallback: แม้ยังไม่ตั้ง VAPID Key บน Vercel ก็ยังแสดง Local Notification ได้
    localStorage.setItem('push_subscribed', 'true');
    return true;
  }
}

// ตรวจสอบว่าเป็น iOS Safari ที่ยังไม่ Add to Home Screen หรือไม่
function isIosNeedsInstall() {
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  return isIOS && !isStandalone;
}

// จัดการข้อมูลคำขอ (ซิงก์ร่วมกับ API และ LocalStorage)
async function getRequests() {
  try {
    const res = await fetch('/api/requests');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.requests)) {
        localStorage.setItem('tracking_requests', JSON.stringify(data.requests));
        return data.requests;
      }
    }
  } catch (e) {}
  return JSON.parse(localStorage.getItem('tracking_requests') || '[]');
}

async function createRequest(username) {
  const newReq = {
    id: 'REQ-' + Date.now().toString().slice(-5),
    username: username || 'user01',
    detail: t('req_sample_detail'),
    status: 'pending',
    createdAt: new Date().toLocaleTimeString()
  };

  const list = await getRequests();
  list.unshift(newReq);
  localStorage.setItem('tracking_requests', JSON.stringify(list));

  try {
    await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', request: newReq })
    });
  } catch (e) {}

  return list;
}

async function updateRequestStatus(id, status) {
  const list = await getRequests();
  const updated = list.map(r => r.id === id ? { ...r, status } : r);
  localStorage.setItem('tracking_requests', JSON.stringify(updated));

  try {
    await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update', id, status, lang: getLang() })
    });
  } catch (e) {}

  return updated;
}

document.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();
});
