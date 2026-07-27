interface Issue {
  type: "error" | "warning";
  message: string;
}


export function calculateScore(
  issues: Issue[]
) {

  let score = 100;


  issues.forEach((issue) => {

    if (issue.type === "error") {
      score -= 15;
    }


    if (issue.type === "warning") {
      score -= 5;
    }

  });


  if (score < 0) {
    score = 0;
  }


  return score;
}