// WHICH FAILING CHECKS OF THE SERVED qpu AUDIT ARE THIS TREE'S TO ANSWER FOR.
//
// The court asks https://qpu.uuidna.com for its audit with no credential, and the unit refuses its protected
// test-integer examples to any caller outside the team that owns them: -32003 team-required-for-test-integer, under
// its theorem textbook_team_factors_test_integer. Those refusals arrive as failing checks, and the court counted them
// as defects, so a green tree could not commit (2026-12-23: 17359 of 17365 over 32 of 32 shards, the six being exactly
// these). The door is right to refuse and right to report it: asked with an authorized release-team context the same
// audit reports every check green, and a toolbox that reported its protected example as passing to an anonymous caller
// would hide the Balancer cache-isolation defect its own regression test watches for. So the reader distinguishes
// "refused for want of authority I do not hold" from "refuted", exactly as this court already distinguishes a moved
// door from a defect in this tree. Any other failure still refuses the commit.
// The classification below is decided by the kernel in evidence/qpu-court/held.lean over its whole finite domain —
// sixteen checks, four independent facts — and the six as measured are held there too. This file carries it out.
export const TEAM_REQUIRED = 'team-required-for-test-integer'

/** `selftest:<box>` aggregates `selftest:<box>:<check>`; it carries a count, not the refusal, so it is held only when
 *  it has failing members of its own and every one of them is held. */
const aggregateOf = (id: string): string | null => (/^selftest:[^:]+$/.test(id) ? `${id}:` : null)

export type ServedCheck = { readonly id: string; readonly evidence: string }

/**
 * Splits the served audit's failing checks into the ones this tree is not answerable for and the ones it is.
 * Order is preserved, so the court reports them as the unit listed them.
 */
export const heldForTeam = (
  failing: readonly ServedCheck[],
): { held: string[]; defects: string[] } => {
  const refusedForTeam = (c: ServedCheck) => c.evidence.includes(TEAM_REQUIRED)
  const held: string[] = []
  const defects: string[] = []
  for (const c of failing) {
    const prefix = aggregateOf(c.id)
    if (prefix === null) { (refusedForTeam(c) ? held : defects).push(c.id); continue }
    const members = failing.filter((m) => m.id.startsWith(prefix))
    ;(members.length > 0 && members.every(refusedForTeam) ? held : defects).push(c.id)
  }
  return { held, defects }
}
