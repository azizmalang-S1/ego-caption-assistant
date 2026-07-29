"use client";

import { useState, useEffect } from "react";

import ModeSelector from "./ModeSelector";
import ActionCard from "./ActionCard";
import CaptionHistory from "./CaptionHistory";
import FavoriteCaptions from "./FavoriteCaptions";
import RuleLibrary from "./RuleLibrary";
import SmartAssistant from "./SmartAssistant";
import UseCaptionTracker from "./UseCaptionTracker";

import { generateCaption } from "@/utils/generateCaption";
import { formatCaption, checkCaptionQuality } from "@/utils/formatCaption";
import { validateActions } from "@/utils/validateActions";
import { calculateScore } from "@/utils/calculateScore";
import { saveData, loadData } from "@/utils/storage";
import { smartAssistant } from "@/utils/smartAssistant";


export default function BuilderWorkspace() {


  const [mode, setMode] = useState<"quick" | "guided">("quick");

  const [copied, setCopied] = useState(false);

  const [history, setHistory] = useState<string[]>([]);

  const [favorites, setFavorites] = useState<string[]>([]);



  const [actions, setActions] = useState([
    {
      id: 1,
      verb: "Pick Up",
      object: "",
      color: "",
      hand: "Right",
      reference: "object",
      location: "",
    },
  ]);





  useEffect(() => {

    const savedHistory =
      loadData("caption_history");


    const savedFavorites =
      loadData("caption_favorites");


    const savedMode =
      loadData("caption_mode");



    if(savedHistory){
      setHistory(savedHistory);
    }


    if(savedFavorites){
      setFavorites(savedFavorites);
    }


    if(
      savedMode === "quick" ||
      savedMode === "guided"
    ){
      setMode(savedMode);
    }


  }, []);






  useEffect(() => {

    saveData(
      "caption_history",
      history
    );

  }, [history]);





  useEffect(() => {

    saveData(
      "caption_favorites",
      favorites
    );

  }, [favorites]);





  useEffect(() => {

    saveData(
      "caption_mode",
      mode
    );

  }, [mode]);







  const validation =
    validateActions(actions);


  const score =
    calculateScore(validation);


  const caption =
    formatCaption(generateCaption(actions));


  const quality =
    actions[0]
    ? checkCaptionQuality(
        caption,
        actions[0].verb,
        actions[0].color ? `${actions[0].color} ${actions[0].object}` : actions[0].object,
        actions[0].hand,
        actions[0].color
      )
    : { total: 0, passed: 0, checks: [] };

  const qualityPercent =
    quality.total > 0
    ? Math.round((quality.passed / quality.total) * 100)
    : 0;


  const assistantData =
    smartAssistant(actions);
  const suggestions = assistantData.suggestions;






  function applySuggestion(
    suggestion:string
  ){

    if(!suggestion) return;


    const lower =
      suggestion.toLowerCase();



    setActions((prev)=>

      prev.map((action)=>{


        if(action.id !== 1){
          return action;
        }



        const updated = {
          ...action,
        };



        if(lower.includes("put")){
          updated.verb = "Put";
        }



        if(lower.includes("pick up")){
          updated.verb = "Pick Up";
        }



        if(lower.includes("table")){
          updated.location = "table";
        }



        return updated;


      })

    );


  }







  async function copyCaption(){

    if(!caption) return;


    await navigator.clipboard.writeText(
      caption
    );



    setHistory((prev)=>[

      caption,

      ...prev.filter(
        item => item !== caption
      ),

    ].slice(0,10));



    setCopied(true);



    setTimeout(()=>{

      setCopied(false);

    },2000);


  }







  async function copyHistoryCaption(
    text:string
  ){

    await navigator.clipboard.writeText(text);

  }







  function deleteHistory(
    index:number
  ){

    setHistory((prev)=>

      prev.filter(
        (_,i)=>i!==index
      )

    );

  }







  function addFavorite(){

    if(!caption) return;


    setFavorites((prev)=>{


      if(prev.includes(caption)){
        return prev;
      }



      return [

        caption,

        ...prev,

      ].slice(0,10);


    });


  }







  async function copyFavorite(
    text:string
  ){

    await navigator.clipboard.writeText(text);

  }







  function removeFavorite(
    index:number
  ){

    setFavorites((prev)=>

      prev.filter(
        (_,i)=>i!==index
      )

    );

  }








  function updateAction(
    id:number,
    field:
      | "verb"
      | "object"
      | "color"
      | "hand"
      | "reference"
      | "location",
    value:string
  ){

    setActions((prev)=>

      prev.map((action)=>

        action.id === id

        ? {

            ...action,

            [field]:value,

          }

        : action

      )

    );

  }







  function addAction(){

    if(actions.length < 3){

      setActions([

        ...actions,

        {

          id: actions.length + 1,

          verb:"Fold",

          object:"",

          color:"",

          hand:"Both",

          reference:"it",

          location:"",

        },

      ]);

    }

  }







  return (

    <div>


      <ModeSelector
        mode={mode}
        setMode={setMode}
      />



      <div className="grid min-h-[700px] grid-cols-3 gap-6">



        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">


          <h2 className="text-xl font-bold text-white">

            ✨ Caption Builder

          </h2>


          <p className="mt-2 text-sm text-zinc-400">

            Mode: {mode}

          </p>



          <div className="mt-6 space-y-5">


            {actions.map((action)=>(

              <ActionCard

                key={action.id}

                number={action.id}

                verb={action.verb}

                object={action.object}

                color={action.color}

                hand={action.hand}

                reference={action.reference}

                location={action.location}


                onChange={(field,value)=>

                  updateAction(
                    action.id,
                    field,
                    value
                  )

                }

              />

            ))}


          </div>



          <button

            onClick={addAction}

            disabled={actions.length===3}

            className="mt-5 w-full rounded-xl border border-zinc-700 py-3 text-white hover:bg-zinc-800 disabled:opacity-40"

          >

            + Add Action

          </button>


        </div>







        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">


          <h2 className="text-xl font-bold text-white">

            📄 Live Preview

          </h2>

          {/* Selection Summary */}
          {actions[0] && (actions[0].verb || actions[0].object) && (
            <div className="mt-4 rounded-xl bg-zinc-950 p-4 space-y-2 text-sm">
              {actions[0].verb && (
                <div className="flex justify-between text-zinc-400">
                  <span>Verb:</span>
                  <span className="text-emerald-400 font-medium">{actions[0].verb}</span>
                </div>
              )}
              {actions[0].object && (
                <div className="flex justify-between text-zinc-400">
                  <span>Object:</span>
                  <span className="text-white font-medium">{actions[0].color ? `${actions[0].color} ${actions[0].object}` : actions[0].object}</span>
                </div>
              )}
              {actions[0].color && (
                <div className="flex justify-between text-zinc-400">
                  <span>Color:</span>
                  <span className="text-white font-medium capitalize">{actions[0].color}</span>
                </div>
              )}
              {actions[0].hand && (
                <div className="flex justify-between text-zinc-400">
                  <span>Hand:</span>
                  <span className="text-white font-medium">{actions[0].hand}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 min-h-32 rounded-2xl bg-zinc-950 p-5 text-zinc-300">

            {caption || "Your caption will appear here..."}

          </div>



          <button

            onClick={copyCaption}

            disabled={!caption}

            className="mt-4 w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"

          >

            {copied
            ? "✅ Copied!"
            : "📋 Copy Caption"
            }

          </button>



          <button

            onClick={addFavorite}

            disabled={!caption}

            className="mt-3 w-full rounded-xl border border-zinc-700 py-3 font-semibold text-white hover:bg-zinc-800 disabled:opacity-40"

          >

            ⭐ Add Favorite

          </button>


          <div className="mt-4">

            <UseCaptionTracker caption={caption} />

          </div>


        </div>







        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">


          <h2 className="text-xl font-bold text-white">

            ✅ Validation

          </h2>



          <div className="mt-6 rounded-2xl bg-zinc-950 p-5">

            <p className="text-sm text-zinc-400">

              📊 EGO Caption Quality

            </p>


            <p className="mt-2 text-4xl font-bold text-emerald-400">

              {score}%

            </p>


          </div>


          {/* Quality Checks */}
          {quality.checks.length > 0 && (
            <div className="mt-5 space-y-2">
              <p className="text-xs text-zinc-500">Quality: {qualityPercent}% ({quality.passed}/{quality.total})</p>
              {quality.checks.map((check, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg bg-zinc-950 px-3 py-2 text-xs">
                  <span>{check.passed ? "✅" : "❌"}</span>
                  <span className={check.passed ? "text-emerald-400" : "text-red-400"}>{check.label}</span>
                </div>
              ))}
            </div>
          )}


          {/* EGO Rule Validation */}
          <div className="mt-5 space-y-3">


            {validation.length===0 && (

              <div className="rounded-xl bg-zinc-950 p-4 text-emerald-400">

                🟢 All EGO rules passed

              </div>

            )}



            {validation.map((issue,index)=>(

              <div

                key={index}

                className={`rounded-xl bg-zinc-950 p-4 ${
                  issue.type==="error"
                  ? "text-red-400"
                  : "text-yellow-400"
                }`}

              >

                {issue.type==="error"
                ? "🔴"
                : "🟡"
                }

                {" "}

                {issue.message}

              </div>

            ))}


          </div>


        </div>


      </div>





      <div className="mt-6">

        <SmartAssistant

          suggestions={suggestions}

          caption={caption}

          onApply={applySuggestion}

        />

      </div>





      <div className="mt-6">

        <CaptionHistory

          captions={history}

          onCopy={copyHistoryCaption}

          onDelete={deleteHistory}

        />

      </div>





      <div className="mt-6">

        <FavoriteCaptions

          captions={favorites}

          onCopy={copyFavorite}

          onRemove={removeFavorite}

        />

      </div>





      <div className="mt-6">

        <RuleLibrary />

      </div>



    </div>

  );

}
