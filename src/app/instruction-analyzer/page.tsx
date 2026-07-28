"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";


export default function InstructionAnalyzerPage() {


  const router = useRouter();


  const [instruction, setInstruction] = useState("");

  const [result, setResult] = useState(false);



  function analyzeInstruction() {

    setResult(true);

  }




  function createProject() {


    const project = {

      id: Date.now(),

      name: "Generated Annotation Project",

      type: "Image Annotation",

      description: instruction,

      classes: [
        "Car",
        "Person",
        "Truck"
      ],

      rules: [
        "Use tight bounding boxes",
        "Include visible objects only",
        "Ignore shadows"
      ],

      status: "Ready",

    };



    const existing = JSON.parse(
      localStorage.getItem("projects") || "[]"
    );


    localStorage.setItem(

      "projects",

      JSON.stringify([
        ...existing,
        project
      ])

    );


    alert("Project created successfully");


    router.push("/projects");


  }




  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-6xl">


        <h1 className="text-3xl font-bold text-white">
          🧠 Instruction Analyzer
        </h1>


        <p className="mt-2 text-zinc-400">
          Analyze instructions and generate annotation projects.
        </p>



        <div className="mt-8 grid gap-6 lg:grid-cols-2">



          <div className="
          rounded-3xl
          border
          border-zinc-800
          bg-zinc-900/80
          p-6
          ">


            <h2 className="text-xl font-bold text-white">
              Project Instruction
            </h2>


            <textarea

              value={instruction}

              onChange={(e)=>setInstruction(e.target.value)}

              placeholder="Paste project instructions here..."

              className="
              mt-4
              h-52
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

              onClick={analyzeInstruction}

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

              Analyze Instruction

            </button>


          </div>





          <div className="
          rounded-3xl
          border
          border-zinc-800
          bg-zinc-900/80
          p-6
          ">


            <h2 className="text-xl font-bold text-white">
              Analysis Result
            </h2>



            {!result && (

              <p className="mt-4 text-zinc-500">
                Waiting for analysis...
              </p>

            )}




            {result && (

              <div className="mt-5 space-y-5">


                <div>
                  <p className="text-sm text-zinc-500">
                    Task Type
                  </p>

                  <p className="text-emerald-400">
                    Image Annotation
                  </p>
                </div>



                <div>
                  <p className="text-sm text-zinc-500">
                    Classes
                  </p>

                  <p className="text-white">
                    Car, Person, Truck
                  </p>
                </div>




                <div>
                  <p className="text-sm text-zinc-500">
                    Rules
                  </p>

                  <ul className="text-zinc-300">
                    <li>✅ Tight bounding boxes</li>
                    <li>✅ Visible objects only</li>
                    <li>✅ Ignore shadows</li>
                  </ul>

                </div>




                <button

                  onClick={createProject}

                  className="
                  rounded-xl
                  border
                  border-emerald-500
                  px-5
                  py-3
                  text-emerald-400
                  hover:bg-emerald-500
                  hover:text-black
                  "

                >

                  Create Project

                </button>



              </div>

            )}



          </div>



        </div>


      </div>


    </main>

  );

}