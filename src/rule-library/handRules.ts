/**
 * Official EGO Hand Rules
 * These rules describe when hand information
 * should or should not appear in a subgoal caption.
 */

export const handRules = {
  /**
   * Include the hand used when it is clearly visible
   * and important to describe the action.
   */
  includeVisibleHand: true,

  /**
   * Allow both hands when both are actively
   * performing the action.
   */
  allowBothHands: true,

  /**
   * Valid hand descriptions.
   */
  validHands: [
    "with the left hand",
    "with the right hand",
    "with both hands",
  ],

  /**
   * Do not mention hands that are not actively
   * involved in the action.
   */
  ignoreInactiveHand: true,
};