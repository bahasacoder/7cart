export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-container">
      {/* Layout UI (e.g., Sidebar, Header) */}
      <main>{children}</main>
    </div>
  );
}
