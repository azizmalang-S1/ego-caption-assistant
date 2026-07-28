"use client";

import { egoRules } from "@/data/egoRules";


export default function RuleLibraryPage() {


  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-6xl">


        <h1 className="text-3xl font-bold text-white">
          📚 EGO Rule Library
        </h1>


        <p className="mt-2 text-zinc-400">
          Reference rules for creating correct EGO captions.
        </p>





        <div className="mt-8 grid gap-6 md:grid-cols-2">



          {egoRules.map((rule)=>(


            <div

              key={rule.verb}

              className="
              rounded-3xl
              border
              border-zinc-800
              bg-zinc-900/80
              p-6
              "

            >



              <h2 className="text-2xl font-bold text-white">
                {rule.verb}
              </h2>



              <p className="mt-1 text-emerald-400">
                {rule.category}
              </p>





              <div className="mt-5">


                <h3 className="font-semibold text-white">
                  Required Information
                </h3>



                <ul className="mt-2 space-y-2">


                  {rule.required.map((item)=>(

                    <li

                      key={item}

                      className="
                      rounded-lg
                      bg-zinc-950
                      p-2
                      text-zinc-300
                      "

                    >

                      ✅ {item}

                    </li>

                  ))}


                </ul>


              </div>







              <div className="mt-5 rounded-xl bg-zinc-950 p-4">


                <p className="text-sm text-zinc-500">
                  Correct Example
                </p>


                <p className="mt-2 text-emerald-400">
                  ✅ {rule.examples.good}
                </p>


              </div>







              <div className="mt-4 rounded-xl bg-zinc-950 p-4">


                <p className="text-sm text-zinc-500">
                  Wrong Example
                </p>


                <p className="mt-2 text-red-400">
                  ❌ {rule.examples.bad}
                </p>


              </div>







              <div className="mt-5">


                <p className="text-sm text-zinc-500">
                  Notes
                </p>


                <p className="mt-2 text-zinc-300">
                  {rule.notes}
                </p>


              </div>





            </div>


          ))}



        </div>



      </div>


    </main>

  );

}