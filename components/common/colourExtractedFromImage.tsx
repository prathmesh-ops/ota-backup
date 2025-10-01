import React, { useState, useEffect } from 'react';
import { usePalette } from 'color-thief-react';
import { cn } from '@/lib/utils';

interface ColorExtractorImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  onColorsExtracted?: (colors: string[]) => void;
  className?: string;
}

const ColorExtractorImage = ({
  src,
  alt,
  width,
  height,
  className,
  onColorsExtracted,
  ...props
}: ColorExtractorImageProps) => {
  const { data: palette, loading, error } = usePalette(src as string, 5, 'hex', {
    crossOrigin: 'anonymous',
    quality: 10,
  });
  
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (palette && !loading && !error) {
      onColorsExtracted?.(palette);
    }
  }, [palette, loading, error, onColorsExtracted]);

  return (
    <div className="relative overflow-hidden rounded-xl">
      <img
        src={src as string}
        alt={alt || 'Image'}
        width={width}
        height={height}
        className={cn(
          'transition-opacity duration-500',
          isLoaded ? 'opacity-100' : 'opacity-0',
          className
        )}
        onLoad={() => setIsLoaded(true)}
        {...props}
      />
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded-xl"></div>
      )}
    </div>
  );
};

export default ColorExtractorImage;