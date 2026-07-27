"use client";

import { useState } from "react";

import BackgroundEffects from "@/components/BackgroundEffects";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import ResultPanel from "@/components/ResultPanel";

import { checkCaption } from "@/utils/checkCaption";
import { CheckResult } from "@/types/rule";


export default function Home() {


  const [page, setPage] = useState("Dashboard");


  const [caption, setCaption] = useState("");

  const [result, setResult] =
    useState<CheckResult | null>(null);




  function handleCheck() {

    setResult(
      checkCaption(caption)
    );

  }




  function handleClear() {

    setCaption("");

    setResult(null);

  }





  return (
    <>

      <BackgroundEffects />


      <main className="min-h-screen bg-zinc-950 p-6">


        <div className="mx-auto flex max-w-7xl gap-6">


          <Sidebar
            page={page}
            setPage={setPage}
          />



          <div className="flex-1">


            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur">


              <Header />



              <div className="mt-8">


                <label className="mb-2 block text-sm font-medium text-zinc-300">

                  Caption

                </label>




                <textarea

                  value={caption}

                  onChange={(e) =>
                    setCaption(e.target.value)
                  }

                  placeholder="Paste your EGO caption here..."

                  className="h-72 w-full rounded-2xl border border-zinc-700 bg-zinc-950 p-4 text-white outline-none transition focus:border-emerald-500"

                />



              </div>





              <div className="mt-6 flex gap-4">



                <button

                  onClick={handleCheck}

                  className="flex-1 rounded-2xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"

                >

                  Check Caption

                </button>





                <button

                  onClick={handleClear}

                  className="rounded-2xl border border-zinc-700 px-6 py-3 text-white transition hover:bg-zinc-800"

                >

                  Clear

                </button>



              </div>





              {result && (

                <ResultPanel
                  result={result}
                />

              )}



            </div>


          </div>


        </div>


      </main>


    </>
  );

}