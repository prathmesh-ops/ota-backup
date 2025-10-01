export function formDataToPayload(formData: Record<string, any>) {
    // Convert form data to the expected payload format
    return {
      name: formData.name,
      price: parseFloat(formData.price) || 0,
      revenue_share_percentage: formData.revenuePercentageEnabled ? formData.revenuePercentage : 0,
      is_active: true,
      tier_level: 1,
      is_enterprise: true,
      features: {
        monthly_upload_minutes: formData.videoMinutesEnabled 
          ? formData.videoMinutes === "unlimited" ? "unlimited" : Number(formData.videoMinutes)
          : "0",
        channel_limit: formData.channelsEnabled
          ? formData.channels === "unlimited" ? "unlimited" : String(formData.channels)
          : "0",
        live_streaming: formData.liveVideos,
        storage_limit_minutes: formData.storageEnabled
          ? formData.storage === "unlimited" ? "unlimited" : Number(formData.storage)
          : "0",
        marketplace_products_limit: formData.marketplace
          ? formData.marketplaceProducts === "unlimited" ? "unlimited" : String(formData.marketplaceProducts)
          : "0",
        member_limit: formData.membersPerChannelEnabled
          ? formData.membersPerChannel === "unlimited" ? "unlimited" : String(formData.membersPerChannel)
          : "0",
        drm_protection: formData.drmProtection,
        public_profile: formData.publicProfile,
        revenue_split: formData.revenuePercentageEnabled ? formData.revenuePercentage : 0,
        analytics: formData.analytics ? "full" : "none",
        promote_video: formData.promoteVideo,
        promote_video_limit: formData.promoteVideo
          ? formData.promoteVideoCount === "unlimited" ? "unlimited" : String(formData.promoteVideoCount)
          : "0"
      }
    };
  }