import { AppHeader } from "../../components/shell/AppHeader";
import { BottomNav } from "../../components/shell/BottomNav";
import { NextEncounterStrip } from "../../components/shell/NextEncounterStrip";
import { SiaSessionProvider } from "../../components/SiaSessionProvider";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiaSessionProvider><div className="min-h-screen bg-sia-nevoa">
      <NextEncounterStrip />
      <AppHeader />
      <main className="mx-auto w-full max-w-[1360px] p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 md:pb-8">
        {children}
      </main>
      <BottomNav />
    </div></SiaSessionProvider>
  );
}
