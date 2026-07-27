interface Action {
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}


function formatHand(hand: string) {
  const value = hand.toLowerCase();

  if (value === "both") {
    return "with both hands";
  }

  if (value === "right") {
    return "with the right hand";
  }

  if (value === "left") {
    return "with the left hand";
  }

  return "";
}


function formatLocation(
  verb: string,
  location: string
) {
  if (!location) return "";

  const value = verb.toLowerCase();

  if (value === "pour") {
    return `into the ${location}`;
  }

  return `on the ${location}`;
}


function formatVerb(
  verb: string,
  first: boolean
) {
  const value = verb.toLowerCase();

  if (first) {
    return (
      value.charAt(0).toUpperCase() +
      value.slice(1)
    );
  }

  return value;
}


export function generateCaption(
  actions: Action[]
) {

  const captions = actions.map(
    (action, index) => {

      const verb = formatVerb(
        action.verb,
        index === 0
      );


      let target =
        action.object
          ? `the ${action.object}`
          : "the object";


      if (
        index > 0 &&
        action.reference === "it"
      ) {
        target = "it";
      }


      if (
        index > 0 &&
        action.reference === "them"
      ) {
        target = "them";
      }


      const location =
        formatLocation(
          action.verb,
          action.location
        );


      const hand =
        formatHand(action.hand);


      return `${verb} ${target} ${location} ${hand}`
        .replace(/\s+/g, " ")
        .trim();

    }
  );


  if (captions.length === 1) {
    return captions[0];
  }


  if (captions.length === 2) {
    return captions.join(" and ");
  }


  return (
    captions.slice(0, -1).join(", ") +
    ", and " +
    captions[captions.length - 1]
  );
}