// เสียงแจ้งเตือน 2 จังหวะสไตล์แอปแชท (LINE-like chime) + สั่งสั่นตัวเครื่อง
function playAlertChimeAndVibrate() {
  // 1. สั่งสั่นมือถือ (Android Chrome รองรับเต็มรูปแบบ)
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate([250, 120, 250, 300, 250, 120, 400]);
    } catch (e) {}
  }

  // 2. เล่นเสียงแจ้งเตือน 2 โน้ตใสๆ คล้ายเสียงแชท
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const melody = [
      { freq: 987.77, time: 0.0, dur: 0.18 },   // B5
      { freq: 1318.51, time: 0.14, dur: 0.35 }  // E6
    ];

    melody.forEach(note => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, ctx.currentTime + note.time);
      gain.gain.setValueAtTime(0.4, ctx.currentTime + note.time);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + note.time + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + note.time);
      osc.stop(ctx.currentTime + note.time + note.dur);
    });
  } catch (e) {
    console.warn('Audio blocked until user gesture:', e);
  }
}

// ทดสอบเด้งแจ้งเตือนระดับระบบมือถือผ่าน Service Worker (เหมือนมีแจ้งเตือนเข้าจริง)
async function triggerTestSystemNotification() {
  playAlertChimeAndVibrate();

  if (!('Notification' in window)) {
    alert(t('notify_unsupported'));
    return;
  }

  if (Notification.permission !== 'granted') {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return;
  }

  const reg = await registerServiceWorker();
  const title = getLang() === 'en'
    ? '🔔 TrackApprove: Request Approved!'
    : '🔔 TrackApprove: อนุมัติคำขอติดตามแล้ว!';
  const body = getLang() === 'en'
    ? 'Admin approved your tracking request (Sound & Vibration Test).'
    : 'Admin กดอนุมัติคำขอของคุณแล้ว (ทดสอบเสียงและสั่นเหมือนแอปแชท)';

  if (reg && reg.showNotification) {
    await reg.showNotification(title, {
      body,
      icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
      badge: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
      vibrate: [250, 120, 250, 300, 250, 120, 400],
      tag: 'test-alert-' + Date.now(),
      renotify: true,
      requireInteraction: true,
      silent: false,
      data: { url: '/user.html' }
    });
  } else {
    new Notification(title, { body });
  }
}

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

// ลงทะเบียนรับ Push Notification จาก Server (ทำงานแม้ปิด Chrome / ล็อกจอ)
async function subscribeUserToPush(username) {
  playAlertChimeAndVibrate(); // ปลดล็อกเสียงและการสั่นบนมือถือทันที

  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    alert(t('notify_unsupported'));
    return { ok: false, serverConnected: false };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    alert(getLang() === 'en'
      ? 'Please tap Allow for notifications in your browser settings.'
      : 'กรุณากด อนุญาต (Allow) การแจ้งเตือน เพื่อให้มือถือเด้งเตือนพร้อมเสียงและสั่น');
    return { ok: false, serverConnected: false };
  }

  const reg = await registerServiceWorker();
  if (!reg) return { ok: false, serverConnected: false };

  try {
    const keyRes = await fetch('/api/push?action=vapidPublicKey');
    const { publicKey } = await keyRes.json();

    if (!publicKey) {
      localStorage.setItem('push_subscribed', 'local');
      return { ok: true, serverConnected: false };
    }

    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }

    const subRes = await fetch('/api/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'subscribe',
        username: username || 'user01',
        subscription
      })
    });

    const subData = await subRes.json();
    localStorage.setItem('push_subscribed', 'true');
    return { ok: true, serverConnected: !!subData.success };
  } catch (err) {
    console.error('Push subscribe error:', err);
    localStorage.setItem('push_subscribed', 'local');
    return { ok: true, serverConnected: false };
  }
}

function isIosDevice() {
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
}

function isStandaloneMode() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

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
