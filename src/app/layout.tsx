import type { Metadata } from "next";
import "./globals.css";

import Sidebar from "@/components/Sidebar";


export const metadata: Metadata = {
  title: "PORMAN AI Data Lab",
  description: "AI Training Data Annotation & Quality Solutions",
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  return (

    <html lang="en">


      <body className="bg-zinc-950">


        <div className="flex min-h-screen">


          <Sidebar />


          <main className="flex-1">

            {children}

          </main>


        </div>


      </body>


    </html>

  );

}