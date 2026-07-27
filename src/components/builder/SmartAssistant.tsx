"use client";

interface SmartAssistantProps {
  suggestions: string[];
  caption?: string;
  onApply?: (suggestion: string) => void;
}


export default function SmartAssistant({
  suggestions,
  caption,
  onApply,
}: SmartAssistantProps) {


  function generateSuggestion() {

    if (!caption) {
      return "";
    }


    let improved = caption;


    if (
      caption.toLowerCase().includes("put") &&
      !caption.toLowerCase().includes("on")
    ) {

      improved =
        `${caption} on the table`;

    }


    return improved;

  }



  const suggestion =
    generateSuggestion();




  return (

    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">


      <h2 className="text-xl font-bold text-white">
        🤖 Smart Assistant
      </h2>




      <div className="mt-5 space-y-3">



        {suggestions.length === 0 && (

          <div className="rounded-xl bg-zinc-950 p-4 text-emerald-400">

            🟢 Caption looks good

          </div>

        )}






        {suggestions.map((item,index)=>(

          <div

            key={index}

            className="rounded-xl bg-zinc-950 p-4 text-yellow-400"

          >

            ⚠️ {item}

          </div>


        ))}






        {suggestion && (

          <div className="rounded-xl bg-zinc-950 p-4">


            <p className="text-sm text-zinc-400">

              ✨ Suggested Caption

            </p>



            <p className="mt-2 text-white">

              {suggestion}

            </p>




            <button

              onClick={() =>
                onApply?.(suggestion)
              }

              className="mt-4 w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700"

            >

              ✨ Apply Suggestion

            </button>



          </div>

        )}



      </div>


    </div>

  );

}