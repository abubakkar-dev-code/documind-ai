import Link from "next/link";
import React from "react";

const Sidebar = () => {
  const links = [
    { title: "documents", path: "/documents" },
    { title: "assistant", path: "/assistant" },
    { title: "collections", path: "/collections" },
    { title: "settings", path: "/settings" },
  ];
  return (
    <div className="h-full">
      {links.map((link, index) => (
        <Link key={index} href={link.path}>
          <div>{link.title}</div>
        </Link>
      ))}
    </div>
  );
};

export default Sidebar;
