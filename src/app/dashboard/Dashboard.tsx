"use client";

interface DashboardProps {
  captions: number;
  favorites: number;
  history: number;
  rules: number;
  score: number;
}


export default function Dashboard({
  captions,
  favorites,
  history,
  rules,
  score,
}: DashboardProps) {


  const cards = [
    {
      title: "Total Captions",
      value: captions,
      icon: "✍️",
    },
    {
      title: "Favorites",
      value: favorites,
      icon: "⭐",
    },
    {
      title: "History Saved",
      value: history,
      icon: "🕒",
    },
    {
      title: "Rules Available",
      value: rules,
      icon: "📚",
    },
    {
      title: "Average Quality",
      value: `${score}%`,
      icon: "📊",
    },
  ];



  return (

    <div>


      <h1 className="text-2xl font-bold text-white">
        📊 Dashboard
      </h1>



      <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3">


        {cards.map((card)=>(

          <div
            key={card.title}
            className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6"
          >

            <div className="text-3xl">
              {card.icon}
            </div>


            <p className="mt-4 text-sm text-zinc-400">
              {card.title}
            </p>


            <p className="mt-2 text-3xl font-bold text-white">
              {card.value}
            </p>


          </div>

        ))}


      </div>


    </div>

  );

}