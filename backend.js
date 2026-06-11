const express = require('express');
const path = require('path');
const https = require('https');
const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON body
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// PayTabs Payment - Create payment request
app.post('/api/payment/create', async (req, res) => {
  try {
    const { amount, cart_id, cart_description, customer_details } = req.body;
    
    const PAYTABS_PROFILE_ID = process.env.PAYTABS_PROFILE_ID;
    const PAYTABS_SERVER_KEY = process.env.PAYTABS_SERVER_KEY;
    
    if (!PAYTABS_PROFILE_ID || !PAYTABS_SERVER_KEY) {
      return res.status(500).json({ 
        success: false, 
        message: 'PayTabs not configured' 
      });
    }

    const paymentData = {
      profile_id: PAYTABS_PROFILE_ID,
      tran_type: 'sale',
      tran_class: 'ecom',
      cart_id: cart_id || `order-${Date.now()}`,
      cart_description: cart_description || 'Pioneers International Service',
      cart_currency: 'USD',
      cart_amount: amount || 100,
      callback: 'https://pioneers-api-production.up.railway.app/api/payment/callback',
      return: customer_details?.return_url || 'https://pioneersint.com/payment-success',
      customer_details: {
        name: customer_details?.name || 'Customer',
        email: customer_details?.email || 'customer@example.com',
        phone: customer_details?.phone || '00962781595846',
        street1: customer_details?.address || 'Amman, Jordan',
        city: 'Amman',
        state: 'Amman',
        country: 'JO',
        zip: '11118'
      }
    };

    // Make request to PayTabs
    const paytabsResponse = await new Promise((resolve, reject) => {
      const postData = JSON.stringify(paymentData);
      const options = {
        hostname: 'secure-egypt.paytabs.com',
        port: 443,
        path: '/payment/request',
        method: 'POST',
        headers: {
          'authorization': PAYTABS_SERVER_KEY,
          'content-type': 'application/json',
          'content-length': Buffer.byteLength(postData)
        }
      };

      const request = https.request(options, (response) => {
        let data = '';
        response.on('data', (chunk) => data += chunk);
        response.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve({ redirect_url: null, tranRef: null, error: data });
          }
        });
      });

      request.on('error', (e) => reject(e));
      request.write(postData);
      request.end();
    });

    if (paytabsResponse.redirect_url) {
      res.json({
        success: true,
        redirect_url: paytabsResponse.redirect_url,
        tran_ref: paytabsResponse.tranRef
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment creation failed',
        error: paytabsResponse.error || paytabsResponse.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// PayTabs Callback
app.post('/api/payment/callback', (req, res) => {
  console.log('PayTabs Callback:', req.body);
  res.json({ received: true });
});

// PayTabs Return
app.get('/api/payment/return', (req, res) => {
  res.json({ status: 'Payment completed', query: req.query });
});

// Contact Form
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  console.log('Contact Form:', { name, email, subject, message });
  res.json({ success: true, message: 'Thank you! We will contact you soon.' });
});

// OTP - Demo Mode
app.post('/api/otp/send', (req, res) => {
  const { email } = req.body;
  const demoCode = '123456'; // Demo mode
  console.log(`OTP sent to ${email}: ${demoCode}`);
  res.json({ success: true, message: 'OTP sent (Demo: 123456)' });
});

app.post('/api/otp/verify', (req, res) => {
  const { code } = req.body;
  if (code === '123456') {
    res.json({ success: true, message: 'OTP verified' });
  } else {
    res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
});

// Certificate Verify (Demo)
app.post('/api/certificate/verify', (req, res) => {
  const { certificateId } = req.body;
  res.json({
    success: true,
    certificate: {
      id: certificateId,
      holder: 'Demo Holder',
      type: 'ISO 9001:2015',
      status: 'active',
      issued: '2025-01-01',
      expires: '2028-01-01'
    }
  });
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Pioneers Backend running on port ${PORT}`);
});
