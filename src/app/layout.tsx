import type { Metadata } from "next";
import "./globals.css";

import Sidebar from "@/components/Sidebar";


export const metadata: Metadata = {
  title: "PORMAN AI — EGO Annotation Platform",
  description: "EGO Project Annotation Tools — Clip Export, Caption Builder, and Quality Control for AI Training Data",
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  return (

    <html lang="en">


      <body className="bg-[color:var(--color-background)]">


        <div className="flex min-h-screen">


          <Sidebar />


          <main className="flex-1 min-h-screen bg-[color:var(--color-background)]">

            {children}

          </main>


        </div>


      </body>


    </html>

  );

}
