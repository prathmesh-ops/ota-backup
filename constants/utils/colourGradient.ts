import { useState, useEffect } from 'react';

export function useColorGradient(colors: string[] = [], angle: number = 135) {
  const [gradient, setGradient] = useState<string>('');
  const [dominantColor, setDominantColor] = useState<string>('');

  useEffect(() => {
    if (colors.length > 0) {
      // Set dominant color (first color from palette)
      setDominantColor(colors[0]);
      
      // Create gradient with all colors
      const gradientColors = colors
        .map((color, index) => {
          const percentage = (index * 100) / (colors.length - 1);
          return `${color} ${percentage}%`;
        })
        .join(', ');
      
      setGradient(`linear-gradient(${angle}deg, ${gradientColors})`);
    }
  }, [colors, angle]);

  return { gradient, dominantColor };
}