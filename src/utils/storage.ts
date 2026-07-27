export function saveData(
  key: string,
  data: any
) {

  if (typeof window === "undefined") {
    return;
  }


  localStorage.setItem(
    key,
    JSON.stringify(data)
  );

}



export function loadData(
  key: string
) {

  if (typeof window === "undefined") {
    return null;
  }


  const data =
    localStorage.getItem(key);



  if (!data) {
    return null;
  }



  try {

    return JSON.parse(data);

  } catch {

    return null;

  }

}