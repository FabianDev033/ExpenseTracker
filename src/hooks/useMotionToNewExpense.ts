import { useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';

// Detecta inclinación lateral / posición horizontal (evita el conflicto con el
// gesto de "agitar" que Expo Go reserva para su Developer Menu).
const TILT_TRIGGER_X = 0.78;
const TILT_RESET_X = 0.45;
const TILT_HOLD_MS = 350;
const COOLDOWN_MS = 1800;
const UPDATE_INTERVAL_MS = 100;

interface UseMotionToNewExpenseOptions {
  enabled: boolean;
  onTrigger: () => void;
}

export function useMotionToNewExpense({
  enabled,
  onTrigger,
}: UseMotionToNewExpenseOptions) {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const onTriggerRef = useRef(onTrigger);
  const tiltStartedAtRef = useRef<number | null>(null);
  const needsResetRef = useRef(false);
  const lastTriggerAtRef = useRef(0);

  useEffect(() => {
    onTriggerRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    let isMounted = true;
    let subscription: { remove: () => void } | null = null;

    // Al volver a enfocar la pantalla, reseteamos la medición de inclinación.
    tiltStartedAtRef.current = null;

    async function setupSensor() {
      try {
        const available = await Accelerometer.isAvailableAsync();
        if (!isMounted) return;

        setIsAvailable(available);

        if (!available || !enabled) {
          return;
        }

        Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        subscription = Accelerometer.addListener(({ x }) => {
          const absX = Math.abs(x);
          const now = Date.now();

          // Histéresis: exige volver cerca de posición vertical antes de otro disparo.
          if (needsResetRef.current) {
            if (absX <= TILT_RESET_X) {
              needsResetRef.current = false;
              tiltStartedAtRef.current = null;
            }
            return;
          }

          if (absX >= TILT_TRIGGER_X) {
            if (tiltStartedAtRef.current === null) {
              tiltStartedAtRef.current = now;
              return;
            }

            const heldLongEnough = now - tiltStartedAtRef.current >= TILT_HOLD_MS;
            const cooldownElapsed = now - lastTriggerAtRef.current >= COOLDOWN_MS;

            if (heldLongEnough && cooldownElapsed) {
              lastTriggerAtRef.current = now;
              needsResetRef.current = true;
              tiltStartedAtRef.current = null;
              onTriggerRef.current();
            }
          } else {
            tiltStartedAtRef.current = null;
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
