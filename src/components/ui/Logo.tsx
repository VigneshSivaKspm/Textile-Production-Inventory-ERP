import React, { useState } from 'react';
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  alt?: string;
}

export const Logo: React.FC<LogoProps> = ({ className, alt = 'Legendary One Logo' }) => {
  const [src, setSrc] = useState<string>(BRAND.logoLocal);

  return (
    <img
      src={src}
      alt={alt}
      onError={() => {
        if (src !== BRAND.logoRemote) {
          setSrc(BRAND.logoRemote);
        }
      }}
      className={cn('object-contain shrink-0 select-none', className)}
      draggable={false}
    />
  );
};
