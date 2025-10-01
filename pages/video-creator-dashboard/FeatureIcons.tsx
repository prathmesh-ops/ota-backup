//@ts-ignore
/* eslint-disable */

import React from 'react';
import Image from 'next/image';

interface IconProps {
  className?: string;
}

export default function VideoIcon({ className = '' }: IconProps) {
  return (
    <Image className='w-5 h-4' src="/images/vc-dashboard/Video.png" alt="Video Icon" width={20} height={16} />
  );
}

export function PaymentIcon({ className = '' }: IconProps) {
  return (
    <Image className='w-[23px] h-[18px]' src="/images/vc-dashboard/card.png" alt="Payment Icon" width={23} height={18} />
  );
}

export function StoreIcon({ className = '' }: IconProps) {
  return (
    <Image className='w-[22px] h-[22px]' src="/images/vc-dashboard/sell-order.png" alt="Store Icon" width={22} height={22} />
  );
}

export function DiscountIcon({ className = '' }: IconProps) {
  return (
    <Image className='w-[23px] h-[23px]' src="/images/vc-dashboard/target.png" alt="Discount Icon" width={23} height={23} />
  );
}
