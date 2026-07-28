"use client";

import { useEffect, useState } from "react";
import { loadData, saveData } from "@/utils/storage";


export default function FavoritesPage() {


  const [favorites, setFavorites] = useState<string[]>([]);



  useEffect(() => {


    const saved =
      loadData("caption_favorites");


    if(saved){

      setFavorites(saved);

    }


  }, []);






  function deleteFavorite(index:number){


    const updated =
      favorites.filter(
        (_,i)=>i !== index
      );


    setFavorites(updated);


    saveData(
      "caption_favorites",
      updated
    );


  }






  function copyCaption(text:string){


    navigator.clipboard.writeText(text);


    alert("Caption copied");


  }







  function clearFavorites(){


    setFavorites([]);


    saveData(
      "caption_favorites",
      []
    );


  }







  return (

    <main className="min-h-screen bg-zinc950 p-8">


      <div className="mx-auto max-w-6xl">


        <div className="flex justify-between">


          <div>

            <h1 className="text-3xl font-bold text-white">
              ⭐ Favorites
            </h1>


            <p className="mt-2 text-zinc-400">
              Saved EGO captions.
            </p>


          </div>



          {favorites.length > 0 && (

            <button

              onClick={clearFavorites}

              className="
              rounded-xl
              bg-red-600
              px-5
              py-3
              text-white
              "

            >

              Clear All

            </button>

          )}



        </div>





        <div className="mt-8 space-y-4">



          {favorites.length === 0 && (

            <div className="
            rounded-2xl
            border
            border-zinc-800
            bg-zinc-900
            p-6
            text-zinc-400
            ">

              No saved captions yet.

            </div>

          )}






          {favorites.map((caption,index)=>(


            <div

              key={index}

              className="
              rounded-2xl
              border
              border-zinc-800
              bg-zinc-900/80
              p-5
              "

            >


              <p className="text-white">
                ⭐ {caption}
              </p>



              <div className="mt-4 flex gap-3">


                <button

                  onClick={()=>
                    copyCaption(caption)
                  }

                  className="
                  rounded-xl
                  bg-blue-600
                  px-4
                  py-2
                  text-white
                  "

                >

                  Copy

                </button>



                <button

                  onClick={()=>
                    deleteFavorite(index)
                  }

                  className="
                  rounded-xl
                  bg-red-600
                  px-4
                  py-2
                  text-white
                  "

                >

                  Delete

                </button>


              </div>



            </div>


          ))}



        </div>



      </div>


    </main>

  );

}