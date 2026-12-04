## Context

The current `personal-omp-plugin` spec combines packaging with contracts for the installed tools, skills, rules and repository checks. Existing narrow specs already own Git operations, mail, vault access and shared OpenSpec validation. `nix-config` uses the portable validation workflow on its default branch and no longer calls `lib.openspecCheck`. Both `phd-thesis` and `test-generalization` still call it on their published default branches.

## Decisions

- Keep marketplace packaging, runtime independence and delivery-specific LSP requirements in the original spec. Move installed-release verification and native hooks to separate repository capabilities. CI and runtime implementation stay unchanged.
- Move independent skill and rule requirements as complete blocks. Keep OpenSpec prompting and write boundaries in the workflow capability, and generated-file freshness and CLI selection in fleet validation. The fleet validator also owns archived task completeness and the remaining Nix retention conditions. Agents still have to stop on incomplete tasks when asked to archive and record task transfers truthfully.
- Make structured commits the owner of the verified checkpoint, explicit push and private notes exception guards. Keep the notes procedure in notes and handoff, including the backup trigger, eligibility and credentials. Do not copy the procedure into the commit contract.
- Combine the vault conventions requirements under notes and handoff. Preserve approval and the prohibition on changing conventions as a side effect. Correct the documentation destination without requiring a second copy in a README. Keep the writing rule's general boundary between vault notes and repository documentation.
- Separate Tern preflight from finance checkout selection. Tern owns host and file access. Finance owns the identity of its working copy and when to use a verified remote checkout.
- Keep the generated OpenSpec consumer hook example in the README. Its two offline command blocks and the workflow derive their version from the same package declaration. Moving the example would change the generator and its consumers without improving the repository instructions that load on every session.

## Validation

Compare moved requirements with their pre-change blocks and account for each intentional consolidation. Strictly validate the change and its resulting specs with the pinned CLI. Run the fast local gate. No plugin release or cross-repository migration is part of this change.
