import { verbs } from "@/data/verbs";
import { checkPronoun } from "@/utils/checkPronoun";

interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}


interface Issue {
  type: "error" | "warning";
  message: string;
}


export function validateActions(
  actions: Action[]
): Issue[] {

  const issues: Issue[] = [];


  actions.forEach((action, index) => {

    const verbRule = verbs.find(
      (item) =>
        item.name.toLowerCase() ===
        action.verb.toLowerCase()
    );


    // Verb check
    if (!action.verb) {
      issues.push({
        type: "error",
        message:
          `Action ${index + 1}: Missing verb`,
      });
    }


    // First action must have object
    if (
      index === 0 &&
      !action.object
    ) {
      issues.push({
        type: "error",
        message:
          "First action needs an object name",
      });
    }


    // Action 2/3 should not introduce missing object
    if (
      index > 0 &&
      action.reference === "object" &&
      !action.object
    ) {
      issues.push({
        type: "warning",
        message:
          `Action ${index + 1}: Object name is missing`,
      });
    }


    // Hand rule
    if (
      verbRule?.needsHand &&
      !action.hand
    ) {
      issues.push({
        type: "warning",
        message:
          `${action.verb} requires hand information`,
      });
    }


    // Location rule
    if (
      verbRule?.needsLocation &&
      !action.location
    ) {
      issues.push({
        type: "error",
        message:
          `${action.verb} requires a destination`,
      });
    }


    // Location should not appear on unnecessary verbs
    if (
      !verbRule?.needsLocation &&
      action.location
    ) {
      issues.push({
        type: "warning",
        message:
          `${action.verb} does not require a destination`,
      });
    }


  });



  // Pronoun rules
  const pronounIssues = checkPronoun(actions);

  issues.push(...pronounIssues);



  return issues;
}