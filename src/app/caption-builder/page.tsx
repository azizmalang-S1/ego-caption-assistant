"use client";

import { useState } from "react";


import {
  verbTemplates,
  verbs,
  items,
  locations,
  hands,
} from "@/data/captionData";

import {
  validateCaption,
  fixCaption,
} from "@/data/egoRules";


export default function CaptionBuilderPage() {


  const [verb,setVerb] = useState("");

  const [item,setItem] = useState("");

  const [location,setLocation] = useState("");

  const [hand,setHand] = useState("");

  const [fixedCaption,setFixedCaption] = useState("");
const [actionCount,setActionCount] =
useState(1);


const [verb2,setVerb2] =
useState("");

const [item2,setItem2] =
useState("");

const [location2,setLocation2] =
useState("");

const [hand2,setHand2] =
useState("");



const [verb3,setVerb3] =
useState("");

const [item3,setItem3] =
useState("");

const [location3,setLocation3] =
useState("");

const [hand3,setHand3] =
useState("");



  const selectedTemplate =
    verbTemplates.find(
      (v)=>v.verb === verb
    );




  const createAction = (
v:string,
i:string,
l:string,
h:string
)=>{

const template =
verbTemplates.find(
(x)=>x.verb === v
);


if(!template || !i)
return "";


return template.template

.replace(
"{item}",
i
)

.replace(
"{location}",
l
)

.replace(
"{hand}",
h
?
` with ${
h === "both hands"
?
"both hands"
:
`the ${h}`
}`
:
""
);

};





const caption1 =
createAction(
verb,
item,
location,
hand
);



const caption2 =
createAction(
verb2,
item2,
location2,
hand2
);



const caption3 =
createAction(
verb3,
item3,
location3,
hand3
);




const caption =
[
caption1,
caption2,
caption3
]

.filter(Boolean)

.join(
" and "
);
    selectedTemplate && item

    ?

    selectedTemplate.template
      .replace(
        "{item}",
        item
      )
      .replace(
        "{location}",
        location
      )
      .replace(
        "{hand}",
        hand
        ?

        ` with ${
          hand === "both hands"
          ? "both hands"
          : `the ${hand}`
        }`

        :

        ""
      )

    :

    "";




  const validation =
    validateCaption(
      caption
    );





  function handleFixCaption(){

    const fixed =
      fixCaption(
        caption
      );


    setFixedCaption(
      fixed
    );

  }






  function saveHistory(){


    if(!caption)
    return;



    const history =
      JSON.parse(

        localStorage.getItem(
          "caption_history"
        )
        ||
        "[]"

      );



    const newCaption = {

      id:
      Date.now(),

      caption,

      date:
      new Date()
      .toLocaleString(),

      valid:
      validation.valid,

    };



    localStorage.setItem(

      "caption_history",

      JSON.stringify(

        [
          newCaption,
          ...history
        ]

      )

    );

  }






  function saveFavorite(){


    if(!caption)
    return;



    const favorites =
      JSON.parse(

        localStorage.getItem(
          "caption_favorites"
        )
        ||
        "[]"

      );



    const newFavorite = {

      id:
      Date.now(),

      caption,

      date:
      new Date()
      .toLocaleString(),

    };



    localStorage.setItem(

      "caption_favorites",

      JSON.stringify(

        [
          newFavorite,
          ...favorites
        ]

      )

    );


    alert(
      "Saved to favorites ⭐"
    );


  }







  function copyCaption(){


    navigator.clipboard.writeText(
      caption
    );


    saveHistory();


    alert(
      "Caption copied"
    );


  }







  const filteredVerbs =
    verbs.filter(

      (v)=>

      v.toLowerCase()
      .includes(
        verb.toLowerCase()
      )

    );





  const filteredItems =
    items.filter(

      (i)=>

      i.toLowerCase()
      .includes(
        item.toLowerCase()
      )

    );







  return (

    <main className="
    min-h-screen
    bg-zinc-950
    p-8
    ">


      <div className="
      mx-auto
      max-w-5xl
      ">


        <h1 className="
        text-3xl
        font-bold
        text-white
        ">

          ✍️ Caption Builder

        </h1>


        <p className="
        mt-2
        text-zinc-400
        ">

          Create and save EGO captions.

        </p>




        <div className="
        mt-8
        rounded-3xl
        border
        border-zinc-800
        bg-zinc-900/80
        p-6
        ">



        <label className="text-white">

          Verb Action

        </label>



        <input

          value={verb}

          onChange={(e)=>
            setVerb(
              e.target.value
            )
          }

          placeholder="Type verb"

          className="
          mt-2
          w-full
          rounded-xl
          border
          border-zinc-700
          bg-zinc-950
          p-3
          text-white
          "

        />



        {verb && (

          <div className="
          mt-2
          flex
          flex-wrap
          gap-2
          ">


          {filteredVerbs
          .slice(0,8)
          .map((v)=>(

            <button

              key={v}

              onClick={()=>
                setVerb(v)
              }

              className="
              rounded-lg
              bg-zinc-800
              px-3
              py-1
              text-white
              "

            >

              {v}

            </button>

          ))}


          </div>

        )}
                <label className="
        mt-6
        block
        text-white
        ">
          Object
        </label>



        <input

          value={item}

          onChange={(e)=>
            setItem(
              e.target.value
            )
          }

          placeholder="Type item"

          className="
          mt-2
          w-full
          rounded-xl
          border
          border-zinc-700
          bg-zinc-950
          p-3
          text-white
          "

        />





        {item && (

          <div className="
          mt-2
          flex
          flex-wrap
          gap-2
          ">


          {filteredItems
          .slice(0,10)
          .map((i)=>(

            <button

              key={i}

              onClick={()=>
                setItem(i)
              }

              className="
              rounded-lg
              bg-zinc-800
              px-3
              py-1
              text-white
              "

            >

              {i}

            </button>

          ))}


          </div>

        )}






        <label className="
        mt-6
        block
        text-white
        ">
          Location
        </label>



        <select

          value={location}

          onChange={(e)=>
            setLocation(
              e.target.value
            )
          }

          className="
          mt-2
          w-full
          rounded-xl
          bg-zinc-950
          p-3
          text-white
          "

        >

          <option value="">

            Select location

          </option>



          {locations.map((l)=>(

            <option

              key={l}

              value={l}

            >

              {l}

            </option>

          ))}


        </select>







        <label className="
        mt-6
        block
        text-white
        ">
          Hand
        </label>




        <select

          value={hand}

          onChange={(e)=>
            setHand(
              e.target.value
            )
          }

          className="
          mt-2
          w-full
          rounded-xl
          bg-zinc-950
          p-3
          text-white
          "

        >


          <option value="">

            Select hand

          </option>



          {hands.map((h)=>(

            <option

              key={h}

              value={h}

            >

              {h}

            </option>

          ))}


        </select>








        <div className="
        mt-8
        rounded-2xl
        bg-zinc-950
        p-5
        ">


          <p className="
          text-sm
          text-zinc-500
          ">

            Generated Caption

          </p>




          <p className="
          mt-3
          text-lg
          text-white
          ">

            {caption ||
            "Your caption will appear here"}

          </p>






          {caption && (

            <div className="mt-4">


              {
              validation.valid

              ?

              <p className="
              font-semibold
              text-emerald-400
              ">

                ✅ EGO Approved

              </p>


              :

              <div>

                <p className="
                font-semibold
                text-red-400
                ">

                  ❌ Needs Fix

                </p>



                <ul className="
                mt-2
                list-disc
                pl-5
                text-red-300
                ">


                  {validation.errors.map(

                    (error,index)=>(

                      <li key={index}>

                        {error}

                      </li>

                    )

                  )}


                </ul>


              </div>

              }


            </div>

          )}






          {fixedCaption && (

            <div className="
            mt-5
            ">


              <p className="
              text-sm
              text-zinc-500
              ">

                Fixed Caption

              </p>


              <p className="
              mt-2
              text-lg
              text-emerald-400
              ">

                {fixedCaption}

              </p>


            </div>

          )}






          {caption && (

            <div className="
            mt-5
            flex
            flex-wrap
            gap-3
            ">



              <button

                onClick={copyCaption}

                className="
                rounded-xl
                bg-blue-600
                px-5
                py-3
                font-semibold
                text-white
                "

              >

                Copy

              </button>





              <button

                onClick={saveFavorite}

                className="
                rounded-xl
                bg-emerald-600
                px-5
                py-3
                font-semibold
                text-white
                "

              >

                ⭐ Save Favorite

              </button>





              {!validation.valid && (

                <button

                  onClick={handleFixCaption}

                  className="
                  rounded-xl
                  bg-yellow-600
                  px-5
                  py-3
                  font-semibold
                  text-white
                  "

                >

                  🔧 Fix Caption

                </button>

              )}



            </div>

          )}



        </div>


        </div>


      </div>


    </main>

  );


}