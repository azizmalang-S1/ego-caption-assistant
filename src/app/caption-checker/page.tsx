"use client";

import { useState } from "react";

import {
  egoRules,
  bannedWords,
} from "@/data/egoRules";



export default function CaptionCheckerPage(){


  const [caption,setCaption] =
    useState("");

  const [result,setResult] =
    useState<any>(null);




  function checkCaption(){


    const text =
      caption.toLowerCase();



    const matchedRule =
      egoRules.find((rule)=>

        text.includes(
          rule.verb.toLowerCase()
        )

      );




    const issues:string[] = [];



    const foundBanned =
      bannedWords.filter((word)=>

        text.includes(
          word.toLowerCase()
        )

      );




    foundBanned.forEach((word)=>{

      issues.push(
        `Banned word detected: ${word}`
      );

    });





    let suggestion = "";




    if(matchedRule){


      const required =
        matchedRule.required;



      if(
        required.includes("Hand information") &&
        !(
          text.includes("right hand") ||
          text.includes("left hand") ||
          text.includes("both hands")
        )
      ){

        issues.push(
          "Missing hand information"
        );


      }




      if(
        required.includes("Object") &&
        text.split(" ").length < 3
      ){

        issues.push(
          "Missing object"
        );

      }



      suggestion =
        matchedRule.examples.good;



    }
    else {


      issues.push(
        "Unknown action verb"
      );


    }





    const score = Math.max(

      100 - (issues.length * 20),

      0

    );




    setResult({

      rule:
      matchedRule?.verb ||
      "None",

      issues,

      score,

      suggestion,

    });


  }






  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-5xl">


        <h1 className="text-3xl font-bold text-white">
          ✅ Caption Checker
        </h1>


        <p className="mt-2 text-zinc-400">
          Validate captions using EGO annotation rules.
        </p>





        <div className="
        mt-8
        rounded-3xl
        border
        border-zinc-800
        bg-zinc-900/80
        p-6
        ">




          <textarea

            value={caption}

            onChange={(e)=>
              setCaption(e.target.value)
            }


            placeholder="Paste caption here..."


            className="
            h-40
            w-full
            rounded-xl
            border
            border-zinc-700
            bg-zinc-950
            p-4
            text-white
            "

          />




          <button

            onClick={checkCaption}


            className="
            mt-4
            rounded-xl
            bg-emerald-600
            px-5
            py-3
            font-semibold
            text-white
            "

          >

            Check Caption

          </button>







          {result && (

            <div className="mt-8 space-y-5">



              <div className="
              rounded-xl
              bg-zinc-950
              p-5
              ">


                <h2 className="text-xl font-bold text-white">

                  Score:
                  <span className="text-emerald-400">
                    {" "}{result.score}%
                  </span>

                </h2>


              </div>







              <div className="text-zinc-300">


                <p>
                  Matched Rule:
                  <span className="text-emerald-400">
                    {" "}{result.rule}
                  </span>
                </p>


              </div>







              <div>


                <h3 className="font-bold text-white">
                  Issues
                </h3>



                {
                  result.issues.length === 0

                  ?

                  <p className="mt-2 text-emerald-400">
                    ✅ Caption is valid
                  </p>


                  :

                  <ul className="mt-2 space-y-2 text-red-400">

                    {result.issues.map(
                      (issue:string)=>(
                        <li key={issue}>
                          ❌ {issue}
                        </li>
                      )
                    )}

                  </ul>

                }



              </div>







              <div className="
              rounded-xl
              bg-zinc-950
              p-4
              ">


                <p className="text-zinc-500">
                  Suggested Caption
                </p>


                <p className="mt-2 text-emerald-400">
                  {result.suggestion}
                </p>


              </div>





            </div>

          )}





        </div>



      </div>


    </main>

  );


}