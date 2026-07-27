import { verbs } from "@/data/verbs";


export function needsLocation(verb: string) {

  const action = verbs.find(
    (item) =>
      item.name.toLowerCase() ===
      verb.toLowerCase()
  );


  return action?.needsLocation ?? false;
}