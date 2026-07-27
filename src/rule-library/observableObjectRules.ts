/**
 * Official EGO Observable Object Rules
 */

export const observableObjectRules = {
  requireObject: true,

  allowPronouns: false,

  invalidObjects: [
    "it",
    "them",
    "something",
    "anything",
    "everything",
  ],

  requireVisibleObject: true,

  allowImpliedObject: false,
};