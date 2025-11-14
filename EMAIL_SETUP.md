# Email Setup Guide for Resumax Contact Form

The contact form uses [Resend](https://resend.com) to send emails. Follow these steps to set it up:

## 1. Create a Resend Account

1. Go to [resend.com](https://resend.com) and sign up for a free account
2. The free tier includes 100 emails/day and 3,000 emails/month

## 2. Get Your API Key

1. After logging in, go to **API Keys** in the dashboard
2. Click **Create API Key**
3. Give it a name (e.g., "Resumax Production")
4. Copy the API key (you'll only see it once!)

## 3. Add Environment Variable

Add the following to your Vercel project environment variables:

\`\`\`
RESEND_API_KEY=re_your_api_key_here
\`\`\`

**To add in Vercel:**
1. Go to your project settings
2. Navigate to **Environment Variables**
3. Add `RESEND_API_KEY` with your API key value
4. Make sure it's available for Production, Preview, and Development environments

## 4. Verify Domain (Production)

For production use, you should verify your own domain:

1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `resumax.com`)
4. Follow the DNS verification steps (add TXT and MX records)
5. Once verified, update the `from` email in `/app/api/contact/route.ts`:

\`\`\`typescript
from: "Resumax Contact <contact@resumax.com>", // Your verified domain
\`\`\`

## 5. Update Recipient Email

In `/app/api/contact/route.ts`, change the recipient email to your desired contact email:

\`\`\`typescript
to: ["your-email@resumax.com"], // Change this to your email
\`\`\`

## 6. Testing

### Development (using onboarding@resend.dev):
- The form will work immediately with the default sender
- Emails will be delivered to the `to` address you specify

### Production (after domain verification):
- All emails will come from your verified domain
- Users can reply directly to the sender email

## Troubleshooting

**Email not sending?**
- Check that `RESEND_API_KEY` is set in your environment variables
- Verify the API key is valid in Resend dashboard
- Check the server logs for error messages

**Emails going to spam?**
- Make sure to verify your domain with proper DNS records
- Add SPF, DKIM, and DMARC records (Resend provides these)

**Rate limits?**
- Free tier: 100 emails/day, 3,000/month
- Paid plans start at $20/month for 50,000 emails

## Current Configuration

The contact form is currently configured to:
- Send emails from: `onboarding@resend.dev` (development) or your verified domain (production)
- Send emails to: `legal@resumax.com`
- Include user's email as `replyTo` for easy responses

All contact form submissions are logged with `[RM]` prefix for debugging.
