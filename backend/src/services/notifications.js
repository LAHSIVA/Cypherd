// backend/src/services/notifications.js
const nodemailer = require('nodemailer');

// Email configuration (using Gmail as example) - only create if credentials exist
let transporter = null;
try {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASS  // Your app password
      }
    });
    console.log('📧 Email notifications configured');
  } else {
    console.log('📧 Email notifications not configured (missing EMAIL_USER/EMAIL_PASS)');
  }
} catch (error) {
  console.log('📧 Email configuration failed:', error.message);
}

// Send email notification
async function sendEmailNotification(to, subject, text, html) {
  try {
    if (!transporter) {
      console.log('📧 Email not configured, skipping notification');
      return { success: false, reason: 'Email not configured' };
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      text: text,
      html: html
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('📧 Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('📧 Email send failed:', error.message);
    return { success: false, error: error.message };
  }
}

// Send transaction notification
async function sendTransactionNotification(type, details) {
  const { sender, recipient, amount_eth, amount_usd, status } = details;
  
  const subject = `🔐 Cypherd Wallet - Transaction ${status === 'success' ? 'Successful' : 'Failed'}`;
  
  const text = `
Transaction ${status === 'success' ? 'Completed' : 'Failed'}!

Type: ${type === 'usd' ? 'USD Transfer' : 'ETH Transfer'}
From: ${sender}
To: ${recipient}
Amount: ${amount_eth} ETH${amount_usd ? ` ($${amount_usd} USD)` : ''}
Status: ${status}
Time: ${new Date().toISOString()}

Thank you for using Cypherd Wallet!
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 10px;">
      <h2 style="text-align: center; margin-bottom: 30px;">🔐 Cypherd Wallet</h2>
      
      <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
        <h3 style="color: ${status === 'success' ? '#4ade80' : '#ef4444'}; margin-top: 0;">
          Transaction ${status === 'success' ? 'Successful ✅' : 'Failed ❌'}
        </h3>
        
        <div style="margin: 15px 0;">
          <strong>Type:</strong> ${type === 'usd' ? 'USD Transfer' : 'ETH Transfer'}
        </div>
        <div style="margin: 15px 0;">
          <strong>From:</strong> <code style="background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 4px;">${sender}</code>
        </div>
        <div style="margin: 15px 0;">
          <strong>To:</strong> <code style="background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 4px;">${recipient}</code>
        </div>
        <div style="margin: 15px 0;">
          <strong>Amount:</strong> ${amount_eth} ETH${amount_usd ? ` ($${amount_usd} USD)` : ''}
        </div>
        <div style="margin: 15px 0;">
          <strong>Time:</strong> ${new Date().toLocaleString()}
        </div>
      </div>
      
      <p style="text-align: center; margin-top: 20px; opacity: 0.8;">
        Thank you for using Cypherd Wallet! 🚀
      </p>
    </div>
  `;

  // For demo purposes, we'll send to a default email if configured
  const recipientEmail = process.env.NOTIFICATION_EMAIL || 'demo@example.com';
  
  return await sendEmailNotification(recipientEmail, subject, text, html);
}

// Telegram notification (bonus feature)
async function sendTelegramNotification(message) {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
      console.log('📱 Telegram not configured, skipping notification');
      return { success: false, reason: 'Telegram not configured' };
    }

    const axios = require('axios');
    const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await axios.post(url, {
      chat_id: process.env.TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: 'HTML'
    });

    console.log('📱 Telegram message sent successfully');
    return { success: true, messageId: response.data.result.message_id };
  } catch (error) {
    console.error('📱 Telegram send failed:', error.message);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendEmailNotification,
  sendTransactionNotification,
  sendTelegramNotification
};
