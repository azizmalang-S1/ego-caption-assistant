/**
 * Official EGO Subgoal Caption Rules
 * This file stores the requirements only.
 * Validation logic belongs in the Rule Engine.
 */

export const subgoalRules = {
  startsWithObservableVerb: true,

  requiresObservableAction: true,

  requiresObject: true,

  allowPeriod: false,

  allowGenericActions: false,

  allowForbiddenWords: false,

  requireSpecificObject: true,

  requireVisibleAction: true,

  requireHumanReadableCaption: true,
};