import logoIcon from '@/assets/logo.png';

export function Footer() {
  return (
    <footer class="py-12 px-6 border-t border-border">
      <div class="container mx-auto">
        <div class="flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-3">
            <img src={logoIcon} alt="Logo E-KTP" width={90} height={90} class="h-[90px] w-[90px]" />
            <div>
              <h3 class="font-bold text-foreground">Digital ID</h3>
              <p class="text-sm text-muted-foreground">Blockchain</p>
            </div>
          </div>
          <p class="text-muted-foreground text-sm">
            © 2024 Digital KTP Blockchain. Semua hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
