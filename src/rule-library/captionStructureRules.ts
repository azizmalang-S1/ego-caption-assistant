/**
 * Official EGO Caption Structure Rules
 */

export const captionStructureRules = {
  requireVerb: true,

  requireObject: true,

  allowMultipleActions: true,

  requireChronologicalOrder: true,

  allowAmbiguousReference: false,

  requireReadableSentence: true,

  allowFutureTense: false,

  allowPastTense: false,

  preferPresentTense: true,
};