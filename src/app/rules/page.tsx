"use client";

import { egoRules } from "@/data/egoRules";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { BookOpen, Check, XCircle } from "@/utils/icons";


export default function RuleLibraryPage() {


  return (

    <PageShell maxWidth="6xl">


        <PageHeader
          icon={BookOpen}
          title="EGO Rule Library"
          description="Reference rules for correct EGO captions."
        />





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
                      flex items-start gap-2
                      "

                    >

                      <Check className="h-4 w-4 mt-0.5 text-emerald-400 flex-shrink-0" /> {item}

                    </li>

                  ))}


                </ul>


              </div>







              <div className="mt-5 rounded-xl bg-zinc-950 p-4">


                <p className="text-sm text-zinc-500">
                  Correct Example
                </p>


                <p className="mt-2 text-emerald-400 flex items-start gap-1">
                  <Check className="h-4 w-4 mt-0.5 flex-shrink-0" /> {rule.examples.good}
                </p>


              </div>







              <div className="mt-4 rounded-xl bg-zinc-950 p-4">


                <p className="text-sm text-zinc-500">
                  Wrong Example
                </p>


                <p className="mt-2 text-red-400 flex items-start gap-1">
                  <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> {rule.examples.bad}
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



    </PageShell>

  );

}
