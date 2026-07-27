/**
 * Official EGO Caption Parser Rules
 */

export const parserRules = {
  normalizeCase: true,

  trimWhitespace: true,

  collapseMultipleSpaces: true,

  removeTrailingPeriod: true,

  preserveOriginalCaption: true,

  tokenizeCaption: true,

  detectVerb: true,

  detectObject: true,

  detectHand: true,

  detectDestination: true,
};