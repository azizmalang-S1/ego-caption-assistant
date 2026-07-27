export const rules = [

  {
    verb: "Pick Up",

    category: "Action",

    rules: [
      "Requires an observable object",
      "Requires hand information",
    ],

    example:
      "Pick up the tissue with the right hand",
  },


  {
    verb: "Put",

    category: "Action",

    rules: [
      "Requires an object",
      "Requires destination",
      "Requires hand information",
    ],

    example:
      "Put the bottle on the table with the right hand",
  },


  {
    verb: "Pour",

    category: "Action",

    rules: [
      "Requires source object",
      "Requires destination",
      "Requires hand information",
    ],

    example:
      "Pour water into the cup with the right hand",
  },


  {
    verb: "Fold",

    category: "Action",

    rules: [
      "Requires object",
      "Requires hand information",
      "Does not require location",
    ],

    example:
      "Fold the cloth with both hands",
  },


  {
    verb: "Move",

    category: "Action",

    rules: [
      "Requires object",
      "May require destination",
      "Requires hand information",
    ],

    example:
      "Move the box to the table with both hands",
  },


];