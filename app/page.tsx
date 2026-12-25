import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { Studio } from "@/features/fitting-room/Studio";
import { getT } from "@/lib/i18n/server";

export default async function HomePage() {
  const t = await getT();
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-2 py-4 sm:mb-10">
        <Logo href="/" />
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <Link href="/wardrobe" prefetch={false} className="text-sm text-accent">{t.nav.wardrobe}</Link>
        </div>
      </header>
      <Studio />
    </main>
  );
}
