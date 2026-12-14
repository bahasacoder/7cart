import StickyMenu from "@/components/header/StickyMenu";
import FooterPanel from "@/components/footer/footer-panel";


export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-container">
      {/* Layout UI (e.g., Sidebar, Header) */}
      <StickyMenu />
      <main>{children}</main>
      <FooterPanel />
    </div>
  );
}
