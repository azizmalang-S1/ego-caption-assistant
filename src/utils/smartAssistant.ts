interface Action {
  verb: string;
  object: string;
  hand: string;
  location: string;
}


export function smartAssistant(
  actions: Action[]
) {

  const suggestions: string[] = [];


  actions.forEach((action) => {


    const verb =
      action.verb.toLowerCase();



    // Object check

    if (!action.object) {

      suggestions.push(
        `${action.verb}: Add an object name`
      );

    }




    // Location check

    if (
      [
        "put",
        "pour",
        "throw",
        "move",
        "carry",
      ].includes(verb)
      &&
      !action.location
    ) {

      suggestions.push(
        `${action.verb}: Add destination/location`
      );

    }




    // Hand check

    if (!action.hand) {

      suggestions.push(
        `${action.verb}: Add hand information`
      );

    }



  });



  return suggestions;

}