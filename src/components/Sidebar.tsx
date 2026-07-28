"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";


export default function Sidebar() {


  const pathname = usePathname();


  const menus = [
    {
      name: "Dashboard",
      icon: "🏠",
      path: "/",
    },
    {
      name: "Project Center",
      icon: "📁",
      path: "/projects",
    },
    {
      name: "Instruction Analyzer",
      icon: "🧠",
      path: "/instruction-analyzer",
    },
    {
      name: "Image Annotation",
      icon: "🖼️",
      path: "/image-annotation",
    },
    {
      name: "Video Annotation",
      icon: "🎥",
      path: "/video-annotation",
    },
    {
      name: "3D LiDAR",
      icon: "🚗",
      path: "/lidar-annotation",
    },
    {
      name: "Quality Control",
      icon: "🔍",
      path: "/quality-control",
    },
    {
      name: "Caption Assistant",
      icon: "✍️",
      path: "/caption-builder",
    },
    {
      name: "Settings",
      icon: "⚙️",
      path: "/settings",
    },
  ];



  return (

    <aside
      className="
      min-h-screen
      w-72
      border-r
      border-zinc-800
      bg-zinc-950
      p-5
      "
    >


      <h1 className="text-xl font-bold text-white">
        🟢 PORMAN AI Data Lab
      </h1>


      <p className="mt-2 text-sm text-zinc-500">
        AI Training Data Solutions
      </p>



      <nav className="mt-8 space-y-2">


        {menus.map((item)=>(

          <Link

            key={item.name}

            href={item.path}

            className={`block rounded-xl px-4 py-3 text-sm text-white transition ${
              
              pathname === item.path
              ? "bg-emerald-600"
              : "hover:bg-zinc-800"

            }`}

          >

            {item.icon} {item.name}

          </Link>


        ))}


      </nav>


    </aside>

  );

}