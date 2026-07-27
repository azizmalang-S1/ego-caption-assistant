"use client";

import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import { loadData } from "@/utils/storage";


export default function DashboardContainer() {

  const [history,setHistory] = useState<string[]>([]);

  const [favorites,setFavorites] = useState<string[]>([]);



  useEffect(()=>{

    const savedHistory =
      loadData("caption_history");


    const savedFavorites =
      loadData("caption_favorites");



    if(savedHistory){

      setHistory(savedHistory);

    }


    if(savedFavorites){

      setFavorites(savedFavorites);

    }


  },[]);




  return (

    <Dashboard

      captions={history.length}

      favorites={favorites.length}

      history={history.length}

      rules={5}

      score={100}

    />

  );

}