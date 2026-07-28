"use client";


export default function SettingsPage() {


  function clearData() {

    localStorage.removeItem("caption_history");
    localStorage.removeItem("caption_favorites");
    localStorage.removeItem("caption_mode");

    alert("Saved data cleared");

  }



  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-6xl">


        <h1 className="text-3xl font-bold text-white">
          ⚙️ Settings
        </h1>


        <p className="mt-2 text-zinc-400">
          Manage PORMAN AI Data Lab preferences.
        </p>




        <div className="mt-8 space-y-6">



          <div className="
            rounded-3xl
            border
            border-zinc-800
            bg-zinc-900/80
            p-6
          ">


            <h2 className="text-xl font-bold text-white">
              🟢 PORMAN AI Data Lab
            </h2>


            <p className="mt-2 text-zinc-400">
              AI training data annotation and quality workspace.
            </p>


            <p className="mt-2 text-sm text-zinc-500">
              Version 1.0
            </p>


          </div>





          <div className="
            rounded-3xl
            border
            border-zinc-800
            bg-zinc-900/80
            p-6
          ">


            <h2 className="text-xl font-bold text-white">
              Data Management
            </h2>


            <p className="mt-2 text-zinc-400">
              Remove locally saved captions and preferences.
            </p>



            <button

              onClick={clearData}

              className="
              mt-4
              rounded-xl
              bg-red-600
              px-5
              py-3
              font-semibold
              text-white
              hover:bg-red-700
              "

            >

              Clear Saved Data

            </button>


          </div>



        </div>


      </div>


    </main>

  );

}