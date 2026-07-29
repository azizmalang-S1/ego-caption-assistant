"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { Brain, Check, FileText } from "@/utils/icons";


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

    <PageShell maxWidth="6xl">


        <PageHeader
          icon={Brain}
          title="Instruction Analyzer"
          description="Analyze instructions and generate project checklists."
        />



        <div className="mt-8 grid gap-6 lg:grid-cols-2">



          <div className="
          rounded-3xl
          border
          border-zinc-800
          bg-zinc-900/80
          p-6
          ">


            <h2 className="text-xl font-bold text-white">
              <FileText className="h-5 w-5 inline mr-2" /> Project Instruction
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

                  <ul className="text-zinc-300 space-y-1">
                    <li className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-400" /> Tight bounding boxes</li>
                    <li className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-400" /> Visible objects only</li>
                    <li className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-400" /> Ignore shadows</li>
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



    </PageShell>

  );

}
