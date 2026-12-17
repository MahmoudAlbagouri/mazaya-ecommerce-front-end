import type { OrdersPulse } from '~/types/models';

const POLL_MS = 20_000;

/** Two short notes; browsers only allow it after the first click on the page. */
function chime(): void {
  try {
    const audio = new AudioContext();
    for (const [at, frequency] of [[0, 880], [0.18, 1175]] as const) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.25, audio.currentTime + at);
      volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + at + 0.35);
      tone.connect(volume).connect(audio.destination);
      tone.start(audio.currentTime + at);
      tone.stop(audio.currentTime + at + 0.4);
    }
    setTimeout(() => void audio.close(), 1500);
  } catch {
    // No sound is fine: the badge and the message are there too.
  }
}

/** What is waiting at the branch, shared by every back-office screen. */
export function useOrdersPulse() {
  const pulse = useState<OrdersPulse | null>('orders-pulse', () => null);
  /** Goes up whenever something changed, so open lists know to refresh. */
  const version = useState('orders-pulse-version', () => 0);
  const admin = useAdminService();
  const toast = useToast();

  async function check(): Promise<void> {
    try {
      const next = await admin.orders.pulse();
      const before = pulse.value;
      pulse.value = next;
      if (!before) return;
      if (JSON.stringify(before) !== JSON.stringify(next)) version.value += 1;
      if (next.latestAt && (!before.latestAt || next.latestAt > before.latestAt)) {
        chime();
        toast.info('وصل طلب جديد', { duration: 10_000, action: { label: 'عرض', to: '/admin/orders' } });
      }
    } catch {
      // Offline for a moment; the next check will tell.
    }
  }

  /** Called once, by the admin layout. */
  function start(): void {
    let timer: ReturnType<typeof setInterval>;
    const onVisible = () => document.visibilityState === 'visible' && void check();
    onMounted(() => {
      void check();
      timer = setInterval(check, POLL_MS);
      document.addEventListener('visibilitychange', onVisible);
    });
    onBeforeUnmount(() => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      pulse.value = null;
    });
  }

  return { pulse, version, check, start };
}
