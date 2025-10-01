import React from 'react';
import { Button } from '@/components/ui/button';
import useAnalytics from '@/hooks/useAnalytics';

const AnalyticsExample: React.FC = () => {
  const { trackEvent } = useAnalytics();

  const handleButtonClick = () => {
    // Track a button click event
    trackEvent({
      action: 'button_click',
      category: 'engagement',
      label: 'example_button',
    });
    
    // Your button click logic here

  };

  const handleVideoPlay = () => {
    // Track a video play event
    trackEvent({
      action: 'video_play',
      category: 'video',
      label: 'example_video',
      value: 1, // You can use this for tracking values like video duration
    });
    
    // Your video play logic here

  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">Google Analytics Example</h2>
      <p>Click the buttons below to trigger Google Analytics events</p>
      
      <div className="space-y-2">
        <Button onClick={handleButtonClick}>
          Track Button Click
        </Button>
        
        <Button variant="outline" onClick={handleVideoPlay}>
          Track Video Play
        </Button>
      </div>
      
      <div className="mt-4 p-4 bg-gray-100 rounded-md">
        <p className="text-sm text-gray-600">
          Open your browser's developer console and check the Network tab to see the Google Analytics requests.
          Look for requests to "google-analytics.com" or "googletagmanager.com".
        </p>
      </div>
    </div>
  );
};

export default AnalyticsExample;
