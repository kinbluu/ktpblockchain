import logoIcon from '@/assets/logo.png';

export function Footer() {
  return (
    <footer class="border-t">
      <div class="page-width flex flex-col items-center justify-between gap-3 py-7 text-center md:flex-row">
        <div class="flex items-center gap-2 font-bold tracking-tight">
          <img src={logoIcon} alt="" class="size-8 object-cover scale-150" />
          Digital ID Blockchain
        </div>
        <p class="text-sm text-muted-foreground">
          © 2024 Digital KTP Blockchain. Semua hak cipta dilindungi.
        </p>
      </div>
    </footer>
  );
}
