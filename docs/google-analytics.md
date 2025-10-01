# Google Analytics Integration

This document explains how to use Google Analytics (gtag.js) in the application.

## Setup

Google Analytics has been integrated into the application using the following components:

1. **Google Analytics Measurement ID**: The tracking ID is stored in `utils/gtag.ts`.
2. **Script Tags**: The necessary script tags are added in both `_document.tsx` and `_app.tsx`.
3. **Page View Tracking**: Automatic page view tracking is set up in `_app.tsx`.
4. **Event Tracking**: A utility for tracking custom events is available in `utils/gtag.ts`.
5. **Custom Hook**: A custom hook `useAnalytics` is available for easy integration in components.

## Configuration

Before using Google Analytics, you need to:

1. Create a Google Analytics 4 property in the [Google Analytics console](https://analytics.google.com/).
2. Get your Measurement ID (starts with "G-").
3. Replace the placeholder Measurement ID in `utils/gtag.ts` with your actual ID:

```typescript
// utils/gtag.ts
export const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX'; // Replace with your actual Measurement ID
```

## Usage

### Tracking Page Views

Page views are automatically tracked when users navigate between pages. This is handled in `_app.tsx` using Next.js router events.

### Tracking Custom Events

To track custom events (like button clicks, form submissions, etc.), use the `useAnalytics` hook:

```tsx
import useAnalytics from '@/hooks/useAnalytics';

const MyComponent = () => {
  const { trackEvent } = useAnalytics();

  const handleButtonClick = () => {
    trackEvent({
      action: 'button_click',
      category: 'engagement',
      label: 'example_button',
      value: 1, // Optional numeric value
    });
    
    // Your button click logic here
  };

  return (
    <button onClick={handleButtonClick}>
      Click Me
    </button>
  );
};
```

### Event Parameters

When tracking events, you can use the following parameters:

- **action** (required): The type of event (e.g., 'click', 'download', 'play').
- **category** (required): The category of the event (e.g., 'engagement', 'ecommerce', 'video').
- **label** (optional): Additional information about the event (e.g., 'homepage_hero_button').
- **value** (optional): A numeric value associated with the event (e.g., price, duration).

## Example

An example implementation is available at:

- Component: `components/AnalyticsExample.tsx`
- Page: `pages/analytics-example.tsx`

Visit `/analytics-example` in your browser to see it in action.

## Testing

To verify that Google Analytics is working:

1. Open your website in a browser.
2. Open the browser's developer tools (F12 or right-click > Inspect).
3. Go to the Network tab.
4. Filter for "google-analytics.com" or "googletagmanager.com".
5. Navigate between pages or trigger events to see the requests being sent.

You can also check the Google Analytics real-time dashboard to see active users and events.

## Privacy Considerations

Remember to:

1. Update your privacy policy to disclose your use of Google Analytics.
2. Consider implementing a cookie consent mechanism if required by regulations like GDPR.
3. Configure Google Analytics to respect Do Not Track settings and anonymize IP addresses where appropriate.
