import { createSignal } from 'solid-js';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Fingerprint, QrCode, Share2, ShieldCheck, Copy, Check } from 'lucide';
import { Icon } from '@/lib/icon';
import { toast } from '@/lib/toast';
import type { DocumentData } from '../../types/blockchain-user';

export function IdentityDocumentCard(props: { doc: DocumentData }) {
  const [isFlipped, setIsFlipped] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;

  const sliceText = (text: string, max = 100) =>
    text && text.length > max ? `${text.slice(0, max)}...` : text;

  const handleClick = () => {
    if (isTouchDevice) setIsFlipped(!isFlipped());
  };
  const handleMouseEnter = () => {
    if (!isTouchDevice) setIsFlipped(true);
  };
  const handleMouseLeave = () => {
    if (!isTouchDevice) setIsFlipped(false);
  };
  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(props.doc.hash ?? '');
      setCopied(true);
      toast.success('Hash disalin');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Gagal menyalin hash');
    }
  };

  return (
    <div class="relative group" style={{ perspective: '1000px' }}>
      <div
        class="relative overflow-hidden border-0 shadow-lg transition-all duration-500 h-[240px]"
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          class={`absolute bg-gradient-to-br ${props.doc.color} inset-0 rounded-md px-4 py-6 flex flex-col items-center justify-center text-center transition-transform duration-500`}
          style={{
            'transform-style': 'preserve-3d',
            'backface-visibility': 'hidden',
            transform: isFlipped() ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          <div class="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />

          <div class="flex justify-between items-center gap-5">
            <div class="flex items-center gap-2">
              <Icon icon={ShieldCheck} class="w-5 h-5 text-yellow-400" />
              <span class="font-bold tracking-wider text-sm opacity-90 text-white">
                ID DIGITAL INDONESIA
              </span>
            </div>
            <div class="w-10 h-8 bg-gradient-to-tr from-yellow-200 to-yellow-600 rounded-md border border-yellow-700/50 shadow-inner opacity-90" />
          </div>

          <div class="space-y-4 mt-2">
            <div>
              <p class="text-[10px] uppercase opacity-70 tracking-widest text-white/80">
                Nama Lengkap
              </p>
              <h3 class="text-lg font-bold font-mono truncate text-white/80">{props.doc.name}</h3>
            </div>
            <div>
              <p class="text-[10px] uppercase opacity-70 tracking-widest text-white/80">
                Nomor Identitas
              </p>
              <p class="text-xl font-mono tracking-wider text-white drop-shadow-sm">
                {props.doc.number.replace(/(\d{4})(?=\d)/g, '$1')}
              </p>
            </div>
          </div>

          <div class="flex justify-between items-center gap-4">
            <Badge
              variant="secondary"
              class="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm gap-1"
            >
              <Icon icon={Fingerprint} class="w-3 h-3" />
              On-Chain
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              class="text-white hover:bg-white/20 hover:text-white text-xs h-8"
              onClick={(e: MouseEvent) => {
                e.stopPropagation();
                setIsFlipped(true);
              }}
            >
              Lihat Detail &rarr;
            </Button>
          </div>
        </div>

        <div
          class="absolute inset-0 rounded-md border-2 border-foreground/20 p-3 flex flex-col justify-between items-center bg-slate-900 text-slate-50 transition-transform duration-500"
          style={{
            'transform-style': 'preserve-3d',
            'backface-visibility': 'hidden',
            transform: isFlipped() ? 'rotateY(360deg)' : 'rotateY(180deg)',
          }}
        >
          <div class="flex justify-between items-center mb-4 border-b border-slate-700 pb-2 w-full">
            <span class="text-sm font-medium text-slate-400">Metadata Blockchain</span>
            <Button
              variant="ghost"
              size="sm"
              class="h-6 w-6 p-0 hover:bg-slate-800 text-slate-400"
              onClick={(e: MouseEvent) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
            >
              &times;
            </Button>
          </div>

          <div class="flex gap-4 items-center flex-1">
            <div class="bg-white p-2 rounded-lg shrink-0">
              <Icon icon={QrCode} class="w-20 h-20 text-slate-900" />
            </div>
            <div class="space-y-2 overflow-hidden">
              <div class="space-y-1">
                <p class="text-[10px] uppercase text-slate-500">Contract Hash</p>
                <div class="flex items-center gap-2 bg-slate-800/50 p-1.5 rounded border border-slate-700">
                  <code class="text-[10px] font-mono truncate">
                    {sliceText(props.doc.hash, 10)}
                  </code>
                  <button
                    type="button"
                    onClick={(e: MouseEvent) => {
                      e.stopPropagation();
                      void copyHash();
                    }}
                    class="hover:bg-slate-700 rounded p-1"
                  >
                    <Icon icon={copied() ? Check : Copy} class="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-auto pt-4 grid grid-cols-2 gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              class="text-slate-900 border-slate-700 hover:bg-slate-800 hover:text-white text-xs w-full"
            >
              <Icon icon={Share2} class="w-3 h-3 mr-2" />
              Share Akses
            </Button>
            <Button size="sm" class="bg-blue-600 hover:bg-blue-700 text-xs w-full">
              <Icon icon={ShieldCheck} class="w-3 h-3 mr-2" />
              Verifikasi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
