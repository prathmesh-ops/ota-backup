type Option = {
    label: string;
    value: string;
    category_id: number;
  };
  
  const OPTIONS: Option[] =[
    { label: 'Accelerate Lite', value: 'accelerate lite', category_id: 1 },
    { label: 'Business Development', value: 'Business Development', category_id: 2 },
    { label: 'Chelsea Goodman', value: 'chelsea goodman', category_id: 3 },
    { label: 'Client Skills', value: 'Client Skills', category_id: 4 },
    { label: 'Coaching', value: 'coaching', category_id: 5 },
    { label: 'Finance', value: 'Finance', category_id: 6 },
    { label: 'Goal Setting', value: 'Goal Setting', category_id: 7 },
    { label: 'House Signs', value: 'house signs', category_id: 8 },
    { label: 'How to Get Referrals', value: 'how to get referrals', category_id: 9 },
    { label: 'Lead Generation', value: 'Lead Generation', category_id: 10 },
    { label: 'Marketing', value: 'Marketing', category_id: 11 },
    { label: 'Neighborhood Agent Map Pin Kit', value: 'neighborhood agent map pin kit', category_id: 12 },
    { label: 'One on One Coaching', value: 'one on one coaching', category_id: 13 },
    { label: 'Personal Growth', value: 'Personal Growth', category_id: 14 },
    { label: 'Public Speaking', value: 'Public Speaking', category_id: 15 },
    { label: 'Real Estate', value: 'real estate', category_id: 16 },
    { label: 'Real Estate Agent', value: 'real estate agent', category_id: 17 },
    { label: 'Real Estate Marketing', value: 'real estate marketing', category_id: 18 },
    { label: 'Realtors', value: 'realtors', category_id: 19 },
    { label: 'Recruitment', value: 'Recruitment', category_id: 20 },
    { label: 'Referrals', value: 'referrals', category_id: 21 },
    { label: 'Social Media', value: 'social media', category_id: 22 },
    { label: 'Technology', value: 'Technology', category_id: 23 },
    { label: 'Time Management', value: 'Time Management', category_id: 24 },
    { label: 'Video & Content Creation', value: 'Video & Content Creation', category_id: 25 },
    { label: 'Virtual', value: 'Virtual', category_id: 26 },
    { label: 'Working with Buyers', value: 'Working with Buyers', category_id: 27 },
    { label: 'Working with Sellers', value: 'Working with Sellers', category_id: 28 }
  ]
export default OPTIONS  ;

export const PLAN_LIST = {
  "Protostar Creator Plan": [
    "100 minutes of videos per month",
    "Manage upto 1 channel with your videos",
    "100 minutes included",
    "50 members registration per channel",
    "Public profile page",
    "60% revenue share",
    "DRM protection for your content",
  ],
  "Super Star Plan": [
    "300 minutes of videos per month",
    "Manage upto 3 channels with your videos",
    "300 minutes included",
    "200 members registration per channel",
    "Public profile page",
    "70% revenue share",
    "DRM protection for your content",
    "Highlight 1 video on the home page for one month",
    "Access basic analytics powered by MUX"
  ],
  "Supernova Star Plan": [
    "1000 minutes of videos per month",
    "Manage Unlimited channels with your videos",
    "1000 minutes included",
    "500 members registration per channel",
    "Public profile page",
    "90% revenue share",
    "DRM protection for your content",
    "Highlight up to 3 videos for an entire month",
    "Access full analytics powered by MUX"
  ]
};
export function transformPlanToPayload(plan: any) {
  // Transform features array into a keyed object
  const features = plan?.features?.reduce((acc: any, feature: any) => {
    acc[feature.feature_key] = {
      value: feature.feature_value,
      enabled: feature.is_enabled,
    };
    return acc;
  }, {});

  return {
    title: plan?.name,
    price: plan?.price,
    id: plan?.id,
    features: [
      `Revenue Share: ${features?.revenue_split?.value || 0}%`,
      `Video Quality: 1080p (e.g., 1080p, 4K)`,
      `Storage: ${
        features?.storage_limit_minutes?.value || 0
      } min available for video uploads`,
      `Channel Limit: ${
        features?.channel_limit?.value || 0
      } channels with your videos`,
      `Members Limit: ${
        features?.member_limit?.value || 0
      } members allowed per channel`,
      `Promote Video: ${
        features?.promote_video?.enabled &&
        parseInt(features?.promote_video_limit?.value) > 0
          ? `Available to promote ${features.promote_video_limit.value} video(s) on the home page for one month`
          : "Not Applicable"
      }`,
      `Profile public link: ${
        features?.public_profile?.enabled
          ? "Showcase a public profile page."
          : "Not Available"
      }`,
      `DRM Protection: ${
        features?.drm_protection?.enabled
          ? "Enjoy DRM protection for your content."
          : "Not Available"
      }`,
    ],
    isMostPopular: true,
    stripePriceId: plan?.stripe_price_id,
    highlighted: true, // or use some other flag like `is_highlighted` if present
  };
}



