"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { Folder } from "@/utils/icons";


export default function ProjectsPage() {


  const categories = [
    "Data Collection",
    "Generic Data",
    "Content & Language",
    "Categorization",
    "Text Highlighting",
    "Transcription",
    "Image Annotation",
    "Image Segmentation",
    "Video Annotation",
    "LiDAR Annotation",
    "LiDAR Segmentation",
  ];



  const [projects, setProjects] = useState<any[]>([]);



  useEffect(() => {

    const savedProjects = JSON.parse(
      localStorage.getItem("projects") || "[]"
    );


    setProjects(savedProjects);


  }, []);




  return (

    <PageShell maxWidth="7xl">


        <PageHeader
          icon={Folder}
          title="Project Center"
          description="Manage annotation projects and tasks."
        />



        <div className="mt-8 grid gap-6 lg:grid-cols-4">



          <div className="
          rounded-3xl
          border
          border-zinc-800
          bg-zinc-900/80
          p-5
          ">


            <h2 className="font-bold text-white">
              Browse Projects
            </h2>


            <div className="mt-4 space-y-2">


              {categories.map((item)=>(

                <button

                  key={item}

                  className="
                  w-full
                  rounded-lg
                  px-3
                  py-2
                  text-left
                  text-sm
                  text-zinc-300
                  hover:bg-zinc-800
                  "

                >

                  {item}

                </button>

              ))}


            </div>


          </div>






          <div className="lg:col-span-3">


            {projects.length === 0 && (

              <div className="
              rounded-3xl
              border
              border-zinc-800
              bg-zinc-900/80
              p-8
              text-zinc-400
              ">

                No active projects yet.

                <br />

                Create a project from Instruction Analyzer.

              </div>

            )}




            <div className="grid gap-6 md:grid-cols-2">


              {projects.map((project)=>(


                <div

                  key={project.id}

                  className="
                  rounded-3xl
                  border
                  border-zinc-800
                  bg-zinc-900/80
                  p-6
                  "

                >


                  <h2 className="text-xl font-bold text-white">
                    {project.name}
                  </h2>



                  <p className="mt-2 text-emerald-400">
                    {project.type}
                  </p>



                  <p className="mt-3 text-sm text-zinc-400">
                    {project.description}
                  </p>




                  <div className="mt-4">


                    <p className="text-sm text-zinc-500">
                      Classes:
                    </p>


                    <p className="text-white">
                      {project.classes?.join(", ")}
                    </p>


                  </div>




                  <p className="mt-3 text-sm text-zinc-500">
                    Status: {project.status}
                  </p>





                  <Link

                    href="/image-annotation"

                    className="
                    mt-5
                    inline-block
                    rounded-xl
                    bg-emerald-600
                    px-5
                    py-3
                    font-semibold
                    text-white
                    hover:bg-emerald-700
                    "

                  >

                    Open Task

                  </Link>



                </div>


              ))}



            </div>


          </div>



        </div>



    </PageShell>

  );

}
