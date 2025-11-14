// Analytics event tracking utilities for Resumax

export const trackEvent = (eventName: string, params?: Record<string, any>) => {
  // Google Analytics 4 event tracking
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, params)
  }

  // Microsoft Clarity custom tags
  if (typeof window !== 'undefined' && (window as any).clarity) {
    (window as any).clarity('set', eventName, params)
  }

  console.log('[RM] Analytics Event:', eventName, params)
}

// Predefined tracking events for common actions
export const analytics = {
  // Resume Analysis Events
  resumeAnalyzed: (jobTitle: string, score: number) => {
    trackEvent('resume_analyzed', {
      event_category: 'engagement',
      event_label: 'Resume Analysis',
      job_title: jobTitle,
      score: score,
    })
  },

  resumeFixed: (creditsUsed: number) => {
    trackEvent('resume_fixed', {
      event_category: 'engagement',
      event_label: 'Resume Fixed',
      credits_used: creditsUsed,
    })
  },

  resumeDownloaded: () => {
    trackEvent('resume_downloaded', {
      event_category: 'engagement',
      event_label: 'Resume Download',
    })
  },

  // Resume Creator Events
  resumeCreated: () => {
    trackEvent('resume_created', {
      event_category: 'engagement',
      event_label: 'Resume Creator Used',
    })
  },

  resumeExported: (creditsUsed: number) => {
    trackEvent('resume_exported', {
      event_category: 'conversion',
      event_label: 'Resume Export',
      credits_used: creditsUsed,
    })
  },

  // Cover Letter Events
  coverLetterAnalyzed: (score: number) => {
    trackEvent('cover_letter_analyzed', {
      event_category: 'engagement',
      event_label: 'Cover Letter Analysis',
      score: score,
    })
  },

  coverLetterFixed: (creditsUsed: number) => {
    trackEvent('cover_letter_fixed', {
      event_category: 'engagement',
      event_label: 'Cover Letter Fixed',
      credits_used: creditsUsed,
    })
  },

  // Subscription Events
  subscriptionStarted: (plan: string, price: number) => {
    trackEvent('subscription_started', {
      event_category: 'conversion',
      event_label: `Subscription: ${plan}`,
      plan: plan,
      value: price,
      currency: 'USD',
    })
  },

  subscriptionCancelled: (plan: string) => {
    trackEvent('subscription_cancelled', {
      event_category: 'engagement',
      event_label: `Cancelled: ${plan}`,
      plan: plan,
    })
  },

  subscriptionUpgraded: (fromPlan: string, toPlan: string, price: number) => {
    trackEvent('subscription_upgraded', {
      event_category: 'conversion',
      event_label: `Upgraded: ${fromPlan} to ${toPlan}`,
      from_plan: fromPlan,
      to_plan: toPlan,
      value: price,
      currency: 'USD',
    })
  },

  // Authentication Events
  userSignedUp: (method: string) => {
    trackEvent('sign_up', {
      event_category: 'engagement',
      event_label: 'User Signup',
      method: method,
    })
  },

  userLoggedIn: (method: string) => {
    trackEvent('login', {
      event_category: 'engagement',
      event_label: 'User Login',
      method: method,
    })
  },

  // Navigation Events
  pageViewed: (pageName: string) => {
    trackEvent('page_view', {
      event_category: 'engagement',
      event_label: pageName,
    })
  },

  ctaClicked: (ctaName: string, location: string) => {
    trackEvent('cta_click', {
      event_category: 'engagement',
      event_label: `CTA: ${ctaName}`,
      cta_name: ctaName,
      location: location,
    })
  },

  // Error Events
  errorOccurred: (errorType: string, errorMessage: string) => {
    trackEvent('error', {
      event_category: 'error',
      event_label: errorType,
      error_message: errorMessage,
    })
  },

  // Feature Usage
  templateViewed: (templateName: string) => {
    trackEvent('template_viewed', {
      event_category: 'engagement',
      event_label: `Template: ${templateName}`,
    })
  },

  jobPresetSelected: (jobTitle: string) => {
    trackEvent('job_preset_selected', {
      event_category: 'engagement',
      event_label: `Job: ${jobTitle}`,
    })
  },
}
