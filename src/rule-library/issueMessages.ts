/**
 * Standard issue titles, messages, and suggestions.
 */

export const issueMessages = {
  emptyCaption: {
    title: "Empty Caption",
    message: "Caption cannot be empty.",
    suggestion: "Enter a valid subgoal caption.",
  },

  forbiddenWord: {
    title: "Forbidden Word",
    message: "Caption contains a forbidden word.",
    suggestion: "Replace the forbidden word with an observable action.",
  },

  invalidStartingVerb: {
    title: "Invalid Starting Verb",
    message: "Caption should start with an observable verb.",
    suggestion: "Start the caption with an observable action.",
  },

  periodNotAllowed: {
    title: "Period Not Allowed",
    message: "Subgoal captions should not end with a period.",
    suggestion: "Remove the period at the end.",
  },

  missingObject: {
    title: "Missing Object",
    message: "Caption should describe a specific object.",
    suggestion: "Specify the object involved in the action.",
  },

  missingDestination: {
    title: "Missing Destination",
    message: "Placement actions should include a destination.",
    suggestion: "Specify where the object is placed.",
  },

  missingHand: {
    title: "Missing Hand",
    message: "Include the acting hand when required.",
    suggestion: "Specify the left hand, right hand, or both hands.",
  },
};