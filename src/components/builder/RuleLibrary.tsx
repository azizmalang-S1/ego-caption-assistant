"use client";

import { useState } from "react";
import { rules } from "@/data/rules";


export default function RuleLibrary() {

  const [search, setSearch] = useState("");



  const filteredRules = rules.filter((item) =>
    item.verb
      .toLowerCase()
      .includes(search.toLowerCase())
  );



  return (

    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">


      <h2 className="text-xl font-bold text-white">
        📚 EGO Rule Library
      </h2>



      <input

        value={search}

        onChange={(e) =>
          setSearch(e.target.value)
        }

        placeholder="Search verb..."

        className="mt-5 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-white"

      />





      <div className="mt-5 space-y-4">


        {filteredRules.map((item) => (

          <div

            key={item.verb}

            className="rounded-2xl bg-zinc-950 p-5"

          >


            <h3 className="text-lg font-bold text-emerald-400">

              {item.verb}

            </h3>



            <p className="mt-1 text-sm text-zinc-400">

              Category: {item.category}

            </p>





            <div className="mt-4 space-y-2">


              {item.rules.map((rule) => (

                <div

                  key={rule}

                  className="text-zinc-300"

                >

                  ✅ {rule}

                </div>

              ))}


            </div>





            <div className="mt-4 rounded-xl bg-zinc-900 p-3">

              <p className="text-sm text-zinc-400">
                Example:
              </p>


              <p className="mt-1 text-white">

                {item.example}

              </p>


            </div>



          </div>


        ))}


      </div>



    </div>

  );

}