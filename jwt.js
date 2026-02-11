// 🔥 IMPORTANT: same-origin, no BASE_URL
let accessToken = null;
let refreshTokenValue = null;

/* ---------------- TAB SWITCHER ---------------- */
function showTab(tab) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  if (tab === 'login') {
    document.getElementById('loginTab').classList.add('active');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
  } else {
    document.getElementById('signupTab').classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
  }
}

/* ---------------- MESSAGE DISPLAY ---------------- */
function showMessage(msg, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = msg;
  messageDiv.style.display = 'block';
  messageDiv.style.background = type === 'success' ? '#d4edda' : '#f8d7da';
  messageDiv.style.color = type === 'success' ? '#155724' : '#721c24';
}

/* ---------------- SIGNUP ---------------- */
document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirm').value;

  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage('Password must be at least 6 characters', 'error');
    return;
  }

  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      showMessage('Registration successful! Please login.', 'success');
      document.getElementById('signupForm').reset();
      showTab('login');
    } else {
      showMessage(data.error || 'Signup failed', 'error');
    }
  } catch (err) {
    showMessage('Server not reachable', 'error');
  }
});

/* ---------------- LOGIN ---------------- */
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      accessToken = data.access_token;
      refreshTokenValue = data.refresh_token;

      document.getElementById('authSection').style.display = 'none';
      document.getElementById('dashboardSection').style.display = 'block';

      document.getElementById('userEmail').textContent = data.user;
      document.getElementById('accessTokenDisplay').textContent =
        accessToken.substring(0, 60) + '...';
      document.getElementById('refreshTokenDisplay').textContent =
        refreshTokenValue.substring(0, 60) + '...';

      showMessage('Login successful!', 'success');
    } else {
      showMessage(data.error || 'Login failed', 'error');
    }
  } catch (err) {
    showMessage('Server not reachable', 'error');
  }
});

/* ---------------- PROTECTED ROUTE ---------------- */
async function testProtectedRoute() {
  try {
    const response = await fetch('/api/protected', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    const data = await response.json();
    const responseArea = document.getElementById('responseArea');
    responseArea.style.display = 'block';
    responseArea.innerHTML = `
      <h3>Protected Route Response:</h3>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `;

    if (response.ok) {
      showMessage('Access granted!', 'success');
    } else {
      showMessage(data.error || 'Access denied', 'error');
    }
  } catch (err) {
    showMessage('Server not reachable', 'error');
  }
}

/* ---------------- REFRESH TOKEN ---------------- */
async function refreshToken() {
  try {
    const response = await fetch('/api/refresh', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${refreshTokenValue}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      accessToken = data.access_token;
      document.getElementById('accessTokenDisplay').textContent =
        accessToken.substring(0, 60) + '...';
      showMessage('Token refreshed successfully!', 'success');
    } else {
      showMessage('Failed to refresh token', 'error');
    }
  } catch (err) {
    showMessage('Server not reachable', 'error');
  }
}

/* ---------------- LOGOUT ---------------- */
async function logout() {
  try {
    const response = await fetch('/api/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (response.ok) {
      accessToken = null;
      refreshTokenValue = null;

      document.getElementById('authSection').style.display = 'block';
      document.getElementById('dashboardSection').style.display = 'none';
      document.getElementById('loginForm').reset();
      document.getElementById('responseArea').style.display = 'none';

      showMessage('Logged out successfully!', 'success');
    }
  } catch (err) {
    showMessage('Server not reachable', 'error');
  }
}
