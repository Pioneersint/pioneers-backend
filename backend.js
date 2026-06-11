const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON body
app.use(express.json());

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  // TODO: Send email via SendGrid
  res.json({ success: true, message: 'Contact form received' });
});

app.post('/api/payment/create', (req, res) => {
  // TODO: Integrate PayTabs
  res.json({ success: true, message: 'Payment session created' });
});

app.post('/api/otp/send', (req, res) => {
  // TODO: Send OTP via SendGrid
  res.json({ success: true, message: 'OTP sent' });
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
