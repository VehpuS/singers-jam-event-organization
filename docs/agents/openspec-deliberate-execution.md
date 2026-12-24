# OpenSpec Deliberate Execution

Applies when implementing or continuing a change under `openspec/changes/`.

- Default unit of work: a batch of one or more related unchecked subtasks, such as `3.1` and `3.2`, that make sense as one commit.
- Before editing, identify the next batch, the owning code surface, and the narrow validation that will falsify the plan.
- Ask the user before editing if a nontrivial choice in API shape, naming, UX, styling, data model, or architecture is not already decided by the artifacts or nearby code, or if the artifacts are ambiguous or missing design guidance.
- After deciding on the implementation strategy, update the subtask in `tasks.md` with the detailed plan, including sub-steps and any design or UX notes. If needed, update `design.md`, the delta specs, or `proposal.md` to clarify the plan, and checkpoint with the user before proceeding.
- Add automated tests for new behavior in the same slice. If automation is impractical, say why and ask before leaving the gap.
- When the batch is complete and validated, check its boxes in `tasks.md` and commit it, then go on to the next batch.
- Park, don't chase: any unrelated bug, finding, idea, improvement, or implementation question met while working on a subtask is not addressed in that slice. Record it as a follow-up in `tasks.md` under a `## Follow-ups` section after the planned tasks, with a one-line description, where it was seen, and the repro if any. Mention it in the end-of-work report (or at a checkpoint, if checkpoints are on) so the user can reprioritize. Only work on it when it blocks the current subtask; then say so and ask first.
- Follow-ups are done after the planned tasks, one at a time through the same loop, and before the change is archived. Do not archive a change with unchecked follow-ups unless the user explicitly drops or defers them (note it in `tasks.md`).
- Checkpoints are opt-in: pause after a batch only when the user asked for checkpoints. Suggest one when a batch touches sign-in, push notifications, live sync between the shared screen and phones, or other external integrations, and list the manual tests those need in the report.
- Use `openspec-incremental-implementation` for the execution loop and `implementation-checkpoint` for an opted-in pause and handoff.
