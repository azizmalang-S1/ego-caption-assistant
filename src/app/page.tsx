"use client";

import Link from "next/link";
import { useEffect, useState } from "react";


export default function Home(){


  const [stats,setStats] = useState({

    captions:0,

    valid:0,

    failed:0,

    favorites:0,

  });




  useEffect(()=>{


    const history =
      JSON.parse(
        localStorage.getItem("caption_history") || "[]"
      );


    const favorites =
      JSON.parse(
        localStorage.getItem("caption_favorites") || "[]"
      );



    const valid =
      history.filter(
        (item:any)=>item.valid
      ).length;



    setStats({

      captions: history.length,

      valid,

      failed:
      history.length - valid,

      favorites:
      favorites.length,

    });



  },[]);





  const cards = [

    {

      title:"✍️ Caption Builder",

      description:
      "Create EGO captions using action rules.",

      link:"/caption-builder",

    },


    {

      title:"✅ Caption Checker",

      description:
      "Validate captions against EGO rules.",

      link:"/caption-checker",

    },


    {

      title:"📚 Rule Library",

      description:
      "Browse annotation requirements.",

      link:"/rules",

    },


    {

      title:"⭐ Favorites",

      description:
      "View saved captions.",

      link:"/favorites",

    },

  ];





  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-6xl">


        <h1 className="text-3xl font-bold text-white">
          🟢 EGO Caption Assistant
        </h1>


        <p className="mt-2 text-zinc-400">
          AI training data caption workspace.
        </p>





        <div className="
        mt-8
        grid
        gap-5
        md:grid-cols-4
        ">



          <StatCard

            title="📝 Captions"

            value={stats.captions}

          />


          <StatCard

            title="✅ Valid"

            value={stats.valid}

          />


          <StatCard

            title="❌ Failed"

            value={stats.failed}

          />


          <StatCard

            title="⭐ Favorites"

            value={stats.favorites}

          />


        </div>







        <h2 className="
        mt-10
        text-xl
        font-bold
        text-white
        ">

          Quick Actions

        </h2>





        <div className="
        mt-5
        grid
        gap-6
        md:grid-cols-2
        ">



          {cards.map((card)=>(


            <Link

              key={card.title}

              href={card.link}

              className="
              rounded-3xl
              border
              border-zinc-800
              bg-zinc-900/80
              p-6
              hover:border-emerald-500
              "

            >


              <h3 className="text-xl font-bold text-white">

                {card.title}

              </h3>



              <p className="mt-3 text-zinc-400">

                {card.description}

              </p>


            </Link>


          ))}



        </div>



      </div>


    </main>

  );

}




function StatCard({

  title,

  value,

}:{

  title:string;

  value:number;

}){


  return (

    <div className="
    rounded-3xl
    border
    border-zinc-800
    bg-zinc-900/80
    p-5
    ">


      <p className="text-sm text-zinc-500">
        {title}
      </p>


      <p className="mt-2 text-3xl font-bold text-white">
        {value}
      </p>


    </div>

  );

}