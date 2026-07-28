"use client";

import { useState } from "react";

import {
  verbTemplates,
  verbs,
  items,
  locations,
  hands,
} from "@/data/captionData";


export default function ActionBuilder(){

  const [actionCount,setActionCount] =
  useState(1);


  const [verb,setVerb] =
  useState("");

  const [item,setItem] =
  useState("");

  const [location,setLocation] =
  useState("");

  const [hand,setHand] =
  useState("");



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




  function createAction(
    v:string,
    i:string,
    l:string,
    h:string
  ){

    const template =
    verbTemplates.find(
      x=>x.verb === v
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
        h==="both hands"
        ?
        "both hands"
        :
        `the ${h}`
      }`
      :
      ""
    );

  }



  const finalCaption = [

    createAction(
      verb,
      item,
      location,
      hand
    ),

    actionCount >=2
    ?
    createAction(
      verb2,
      item2,
      location2,
      hand2
    )
    :
    "",


    actionCount >=3
    ?
    createAction(
      verb3,
      item3,
      location3,
      hand3
    )
    :
    ""

  ]

  .filter(Boolean)

  .join(" and ");





  return (

    <div>

      <h2 className="
      text-white
      text-xl
      font-bold
      ">

      Action Builder

      </h2>



      <div className="mt-3 flex gap-2">

      {[1,2,3].map(num=>(

        <button

        key={num}

        onClick={()=>
          setActionCount(num)
        }

        className="
        rounded-lg
        bg-zinc-800
        px-4
        py-2
        text-white
        "

        >

        {num} Action

        </button>

      ))}


      </div>



      <p className="
      mt-5
      text-white
      ">

      Generated:

      </p>


      <p className="
      text-emerald-400
      ">

      {finalCaption ||
      "No caption"}

      </p>


    </div>

  );

}