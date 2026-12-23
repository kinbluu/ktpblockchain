import type { JSX } from '@solidjs/web';
import logoPng from '@/assets/logo.png';
import ShimmerText from './shimmer-text';

export function Header(props: { children?: JSX.Element }) {
  return (
    <header class="border-b bg-card">
      <div class="page-width flex min-h-18 items-center justify-between gap-2 sm:min-h-20">
        <a href="/" class="flex items-center gap-2 tracking-tight">
          <img src={logoPng} alt="" class="size-8 object-cover scale-150 sm:size-10" />
          <ShimmerText text="Digital ID Blockchain" class="max-w-24 text-sm leading-tight sm:max-w-none sm:text-lg" />
        </a>
        {props.children}
      </div>
    </header>
  );
}
