const API = 'https://ai-resume-and-job-tracker.onrender.com/api';
const $ = (id) => document.getElementById(id);
const say = (text) => ($('message').textContent = text);

async function post(path, body, token) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) await showLogin();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function showLogin() {
  await chrome.storage.local.remove('token');
  $('loginBox').hidden = false;
  $('jobBox').hidden = true;
}

async function showJob() {
  $('loginBox').hidden = true;
  $('jobBox').hidden = false;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({ text: window.getSelection().toString(), title: document.title }),
    });
    $('title').value = result.title;
    $('link').value = tab.url;
    $('description').value = result.text;
  } catch {
    say('Cannot read this page. Type or paste the details.');
  }
}

async function run(button, waitText, work) {
  button.disabled = true;
  say(waitText);
  try {
    await work();
  } catch (err) {
    say(err.message);
  } finally {
    button.disabled = false;
  }
}

$('loginBtn').onclick = () => run($('loginBtn'), 'Logging in... this can take a minute', async () => {
  const { token } = await post('/auth/login', { email: $('email').value, password: $('password').value });
  await chrome.storage.local.set({ token });
  say('');
  await showJob();
});

$('saveBtn').onclick = () => run($('saveBtn'), 'Saving... keep this popup open', async () => {
  const { token } = await chrome.storage.local.get('token');
  await post('/jobs', {
    title: $('title').value,
    company: $('company').value,
    link: $('link').value,
    description: $('description').value,
  }, token);
  say('Saved! Check your dashboard.');
});

$('logoutBtn').onclick = showLogin;

chrome.storage.local.get('token').then(({ token }) => (token ? showJob() : showLogin()));