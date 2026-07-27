"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";


export default function Sidebar() {


  const pathname = usePathname();



  const menus = [
    {
      name: "Dashboard",
      icon: "🏠",
      path: "/dashboard",
    },
    {
      name: "Caption Builder",
      icon: "✍️",
      path: "/caption-builder",
    },
    {
      name: "Caption Checker",
      icon: "✅",
      path: "/caption-checker",
    },
    {
      name: "Instruction Analyzer",
      icon: "🧠",
      path: "/instruction-analyzer",
    },
  ];



  return (

    <div className="min-h-screen w-64 border-r border-zinc-800 bg-zinc-950 p-5">


      <h1 className="text-xl font-bold text-white">
        🟢 EGO Assistant
      </h1>



      <div className="mt-8 space-y-2">


        {menus.map((item)=>(

          <Link

            key={item.name}

            href={item.path}

            className={`block w-full rounded-xl px-4 py-3 text-white ${
              pathname === item.path
              ? "bg-emerald-600"
              : "hover:bg-zinc-800"
            }`}

          >

            {item.icon} {item.name}

          </Link>


        ))}


      </div>


    </div>

  );

}