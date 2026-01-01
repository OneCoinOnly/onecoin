import { useEffect, useRef } from 'react';

export const useFeedGenerator = (isActive: boolean) => {
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      const generateContent = async () => {
        console.log('Generating content...');
        try {
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-feed`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json',
              },
            }
          );
          const result = await response.json();
          console.log('Generation result:', result);
        } catch (error) {
          console.error('Feed generation error:', error);
        }
      };

      console.log('Feed generator activated');
      generateContent();

      intervalRef.current = window.setInterval(() => {
        generateContent();
      }, 12000);
    } else {
      console.log('Feed generator deactivated');
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive]);
};
