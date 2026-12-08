import { useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';

const SHAKE_THRESHOLD_G = 1.85;
const SHAKE_COOLDOWN_MS = 1800;
const UPDATE_INTERVAL_MS = 100;

interface UseShakeToNewExpenseOptions {
  enabled: boolean;
  onShake: () => void;
}

export function useShakeToNewExpense({
  enabled,
  onShake,
}: UseShakeToNewExpenseOptions) {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const onShakeRef = useRef(onShake);
  const lastShakeAtRef = useRef(0);

  useEffect(() => {
    onShakeRef.current = onShake;
  }, [onShake]);

  useEffect(() => {
    let isMounted = true;
    let subscription: { remove: () => void } | null = null;

    async function setupSensor() {
      try {
        const available = await Accelerometer.isAvailableAsync();
        if (!isMounted) return;

        setIsAvailable(available);

        if (!available || !enabled) {
          return;
        }

        Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          // En reposo la gravedad da una magnitud cercana a 1.0g.
          const magnitude = Math.sqrt(x * x + y * y + z * z);
          const now = Date.now();

          if (
            magnitude >= SHAKE_THRESHOLD_G &&
            now - lastShakeAtRef.current >= SHAKE_COOLDOWN_MS
          ) {
            lastShakeAtRef.current = now;
            onShakeRef.current();
          }
        });
      } catch (error) {
        console.error('No se pudo inicializar el acelerómetro:', error);
        if (isMounted) {
          setIsAvailable(false);
        }
      }
    }

    void setupSensor();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, [enabled]);

  return {
    isAvailable,
  };
}
