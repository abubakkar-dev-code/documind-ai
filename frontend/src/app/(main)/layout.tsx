import Navbar from "./componenets/Navbar";
import Sidebar from "./componenets/Sidebar";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex border min-h-dvh">
      <aside className="border-r w-[18%] py-2 px-4">
        <Sidebar />
      </aside>
      <div className="flex-1 py-2 px-4">
        <Navbar />
        <div>{children}</div>
      </div>
    </div>
  );
};
export default MainLayout;
