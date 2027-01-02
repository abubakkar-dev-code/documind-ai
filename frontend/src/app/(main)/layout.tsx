import Navbar from "./componenets/Navbar";
import Sidebar from "./componenets/Sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f6f8fb] font-[family-name:var(--font-manrope)] text-[#172b46]">
      <Sidebar />
      <div className="min-h-screen lg:ml-[200px]">
        <Navbar />
        <main className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-7 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
