export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  try {
    const { email, imageBase64, mimeType = 'image/jpeg' } = req.body || {};

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (typeof imageBase64 !== 'string' || !imageBase64.startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Invalid image data.' });
    }

    const base64Data = imageBase64.split(',')[1];
    if (!base64Data) {
      return res.status(400).json({ success: false, message: 'Missing image attachment.' });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'ECO SNAP <onboarding@resend.dev>',
        to: [email.trim()],
        subject: 'Your ECO SNAP Photo — #AAUGoesGreen',
        html: `
          <p>Thanks for celebrating sustainability with <strong>Al Ain University</strong>!</p>
          <p>Your ECO SNAP photo is attached.</p>
        `,
        attachments: [
          {
            filename: 'AAU_ECO_SNAP_Photo.jpg',
            content: base64Data,
            contentType: mimeType,
          },
        ],
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error('Resend error:', details);
      return res.status(502).json({ success: false, message: 'Email service rejected the send.' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ success: false, message: 'Unexpected server error.' });
  }
}
