import { useState, useEffect, useRef } from 'react';
import { getCurrentReading } from '../api';

export const useLiveReadings = (interval = 2000) => {
  const [reading, setReading] = useState(null);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    const fetchReading = async () => {
      try {
        const data = await getCurrentReading();
        setReading(data);
        setIsConnected(true);
        setError(null);
      } catch (err) {
        console.error('Error fetching live reading:', err);
        setError(err.message);
        setIsConnected(false);
      }
    };

    fetchReading();
    intervalRef.current = setInterval(fetchReading, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [interval]);

  return { reading, error, isConnected };
};

