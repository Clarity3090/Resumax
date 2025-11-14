# Analytics Setup Guide for Resumax

This guide explains how to set up analytics tracking for Resumax to monitor user behavior and optimize the application.

---

## 1. Google Analytics 4 (GA4)

### Setup Steps:

1. **Create GA4 Property**:
   - Go to [Google Analytics](https://analytics.google.com/)
   - Click "Admin" in the bottom left
   - Under "Property", click "Create Property"
   - Enter property name: "Resumax"
   - Select your timezone and currency
   - Click "Create"

2. **Get Measurement ID**:
   - After creating the property, click "Data Streams"
   - Click "Add stream" > "Web"
   - Enter website URL: `https://resumax.xyz`
   - Give it a name: "Resumax Production"
   - Copy the **Measurement ID** (format: `G-XXXXXXXXXX`)

3. **Add to Vercel**:
   - Go to your Vercel project settings
   - Navigate to "Environment Variables"
   - Add new variable:
     - **Name**: `NEXT_PUBLIC_GA_ID`
     - **Value**: `G-XXXXXXXXXX` (your Measurement ID)
     - **Environment**: Production, Preview, Development
   - Click "Save"

4. **Redeploy**:
   - Redeploy your application for changes to take effect
   - Google Analytics will start tracking within 24-48 hours

### What GA4 Tracks:
- Page views
- User sessions
- Traffic sources
- Device types (mobile, desktop, tablet)
- Geographic locations
- User flow through the site
- Conversion events

---

## 2. Microsoft Clarity (Optional but Recommended)

Microsoft Clarity provides heatmaps and session recordings to understand user behavior.

### Setup Steps:

1. **Create Clarity Account**:
   - Go to [Microsoft Clarity](https://clarity.microsoft.com/)
   - Sign in with Microsoft account
   - Click "Add new project"

2. **Setup Project**:
   - Project name: "Resumax"
   - Website URL: `https://resumax.xyz`
   - Select category: "Business & Industrial"
   - Click "Add project"

3. **Get Project ID**:
   - After creating project, copy the **Project ID** (10-character code)

4. **Add to Vercel**:
   - Go to your Vercel project settings
   - Navigate to "Environment Variables"
   - Add new variable:
     - **Name**: `NEXT_PUBLIC_CLARITY_ID`
     - **Value**: Your Clarity Project ID
     - **Environment**: Production only (recommended)
   - Click "Save"

5. **Redeploy**:
   - Redeploy your application
   - Clarity will start tracking immediately

### What Clarity Tracks:
- Heatmaps (clicks, scrolls, mouse movement)
- Session recordings
- Rage clicks (frustrated users)
- Dead clicks (non-functional elements)
- Scroll depth
- JavaScript errors

---

## 3. Vercel Analytics (Already Active)

Vercel Analytics is already integrated into your application and tracks:
- Page views
- Unique visitors
- Real User Monitoring (RUM)
- Core Web Vitals (performance metrics)
- Top pages
- Top referrers

No additional setup required - it's automatically enabled for your Vercel deployment.

---

## 4. SEO Indexing

### Sitemap
Your sitemap is located at: `https://resumax.xyz/sitemap.xml`

**Submit to Google**:
1. Go to [Google Search Console](https://search.google.com/search-console)
2. Add property: `https://resumax.xyz`
3. Verify ownership (via DNS or HTML file)
4. Go to "Sitemaps" in left menu
5. Enter: `sitemap.xml`
6. Click "Submit"

### Robots.txt
Your robots.txt is at: `https://resumax.xyz/robots.txt`

This tells search engines:
- Allow crawling of all public pages
- Disallow crawling of dashboard and API routes
- Points to sitemap location

---

## 5. Privacy Compliance

All analytics are GDPR and privacy-compliant:
- No personally identifiable information (PII) is tracked
- Users can opt-out via browser settings
- Data is anonymized
- Complies with cookie consent requirements

**Update Privacy Policy**: Make sure to mention Google Analytics and Microsoft Clarity in your Privacy Policy.

---

## 6. Custom Event Tracking (Optional)

You can track custom events for specific user actions:

\`\`\`typescript
// Track resume analysis
if (window.gtag) {
  window.gtag('event', 'resume_analyzed', {
    event_category: 'engagement',
    event_label: 'Resume Analysis Completed'
  });
}

// Track subscription upgrade
if (window.gtag) {
  window.gtag('event', 'subscription_upgraded', {
    event_category: 'conversion',
    event_label: 'Premium Subscription',
    value: 9.99
  });
}
\`\`\`

---

## 7. Analytics Dashboard Access

Once set up, you can access your analytics at:
- **Google Analytics**: https://analytics.google.com/
- **Microsoft Clarity**: https://clarity.microsoft.com/
- **Vercel Analytics**: Your Vercel project dashboard > Analytics tab

---

## Support

If you have issues setting up analytics, check:
1. Environment variables are correctly set
2. Application has been redeployed after adding env vars
3. Ad blockers aren't preventing tracking scripts
4. Browser console for any JavaScript errors

For GA4 issues: [GA4 Help Center](https://support.google.com/analytics/)
For Clarity issues: [Clarity Documentation](https://docs.microsoft.com/en-us/clarity/)
\`\`\`

```json file="" isHidden
