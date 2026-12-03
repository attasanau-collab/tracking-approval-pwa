function showToast(msg, type = 'info') {
  const el = document.getElementById('status-toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast ' + type;
  el.style.display = 'block';
  if (type !== 'info') {
    setTimeout(() => { el.style.display = 'none'; }, 5000);
  }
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

async function createRequest(username, email, detail) {
  const newReq = {
    id: 'REQ-' + Date.now().toString().slice(-5),
    username: username || 'user01',
    email: email || '',
    detail: detail || t('req_sample_detail'),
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
  showToast(t('sending_email'), 'info');
  const list = await getRequests();
  const updated = list.map(r => r.id === id ? { ...r, status } : r);
  localStorage.setItem('tracking_requests', JSON.stringify(updated));

  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update', id, status, lang: getLang() })
    });
    const data = await res.json();
    if (data.emailSent) {
      showToast(t('email_sent_ok') + ` (${data.sentTo})`, 'ok');
    } else {
      showToast(data.emailError || t('email_sent_fail'), 'err');
    }
  } catch (e) {
    showToast(t('email_sent_fail'), 'err');
  }

  return updated;
}

async function sendTestGmailAlert(email, username) {
  if (!email) {
    alert(getLang() === 'en' ? 'Please enter a valid Gmail address.' : 'กรุณากรอกอีเมล Gmail ก่อนทดสอบ');
    return;
  }
  showToast(t('sending_email'), 'info');
  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test_email', email, username, lang: getLang() })
    });
    const data = await res.json();
    if (data.emailSent) {
      showToast(t('email_sent_ok') + ` (${email})`, 'ok');
    } else {
      showToast(data.emailError || t('email_sent_fail'), 'err');
    }
  } catch (e) {
    showToast(t('email_sent_fail'), 'err');
  }
}
