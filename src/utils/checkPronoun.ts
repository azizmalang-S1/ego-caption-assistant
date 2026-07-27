interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}


interface PronounIssue {
  type: "error" | "warning";
  message: string;
}


function isPlural(word: string) {
  return word.toLowerCase().endsWith("s");
}


export function checkPronoun(
  actions: Action[]
): PronounIssue[] {

  const issues: PronounIssue[] = [];


  const objects = actions
    .map((action) => action.object)
    .filter(Boolean);



  actions.forEach((action, index) => {


    if (index === 0) {
      return;
    }



    // "it" validation
    if (action.reference === "it") {

      if (objects.length === 0) {
        issues.push({
          type: "error",
          message:
            "Pronoun 'it' has no object reference.",
        });
      }


      if (objects.length > 1) {
        issues.push({
          type: "error",
          message:
            "Pronoun 'it' is ambiguous because multiple objects are active.",
        });
      }

    }




    // "them" validation
    if (action.reference === "them") {

      const hasPluralObject =
        objects.some((item) =>
          isPlural(item)
        );


      if (!hasPluralObject) {
        issues.push({
          type: "warning",
          message:
            "Pronoun 'them' should refer to a plural object.",
        });
      }

    }



  });


  return issues;
}