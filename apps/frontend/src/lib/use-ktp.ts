import { createSignal, onSettled } from 'solid-js';
import { getKtpRecord, type KtpRecord } from './services';

export function createKtpData(userId: () => string | undefined) {
  const [data, setData] = createSignal<KtpRecord | undefined>(undefined);

  onSettled(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      const id = userId();
      if (!id) return;
      try {
        const record = await getKtpRecord(id);
        if (cancelled) return;
        setData(record);
        if (record.status === 'PENDING') {
          timer = setTimeout(load, 2000);
        }
      } catch {
        if (!cancelled) timer = setTimeout(load, 2000);
      }
    };
    void load();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  });

  return data;
}
