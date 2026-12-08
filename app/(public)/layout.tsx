import { CustomCursor } from "@/components/motion/CustomCursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { FloatingActions } from "@/components/public/FloatingActions";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { getPublicSettings } from "@/lib/settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSettings();

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-[#1A120B] text-[#F5EBDD]">
        <CustomCursor />
        <SiteHeader />
        <PageTransition>
          <div className="flex-1">{children}</div>
        </PageTransition>
        <SiteFooter settings={settings} />
        <FloatingActions whatsappNumber={settings.whatsapp_number} />
      </div>
    </SmoothScrollProvider>
  );
}
