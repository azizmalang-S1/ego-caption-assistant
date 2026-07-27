interface CaptionHistoryProps {
  captions: string[];
  onCopy: (caption: string) => void;
  onDelete: (index: number) => void;
}


export default function CaptionHistory({
  captions,
  onCopy,
  onDelete,
}: CaptionHistoryProps) {

  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">

      <h2 className="text-xl font-bold text-white">
        🕒 Caption History
      </h2>


      <div className="mt-5 space-y-3">


        {captions.length === 0 && (
          <div className="rounded-xl bg-zinc-950 p-4 text-zinc-400">
            No saved captions yet.
          </div>
        )}



        {captions.map((caption, index) => (

          <div
            key={index}
            className="rounded-xl bg-zinc-950 p-4"
          >

            <p className="text-sm text-zinc-300">
              {caption}
            </p>



            <div className="mt-3 flex gap-2">


              <button
                onClick={() =>
                  onCopy(caption)
                }
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white"
              >
                📋 Copy
              </button>



              <button
                onClick={() =>
                  onDelete(index)
                }
                className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
              >
                🗑 Delete
              </button>


            </div>


          </div>

        ))}


      </div>


    </div>
  );
}