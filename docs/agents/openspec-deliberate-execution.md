# OpenSpec Deliberate Execution

Applies when implementing or continuing a change under `openspec/changes/`.

- Default unit of work: one unchecked numbered subtask such as `3.1` or `4.2`.
- Before editing, identify the next subtask, the owning code surface, and the narrow validation that will falsify the plan.
- Ask the user before editing if a nontrivial choice in API shape, naming, UX, styling, data model, or architecture is not already decided by the artifacts or nearby code, or if the artifacts are ambiguous or missing design guidance.
- After deciding on the implementation strategy, update the subtask in `tasks.md` with the detailed plan, including sub-steps and any design or UX notes. If needed, update `design.md`, the delta specs, or `proposal.md` to clarify the plan, and checkpoint with the user before proceeding.
- Add automated tests for new behavior in the same slice. If automation is impractical, say why and ask before leaving the gap.
- When the slice is complete and validated, update only that checkbox in `tasks.md`.
- Park, don't chase: any unrelated bug, finding, idea, improvement, or implementation question met while working on a subtask is not addressed in that slice. Record it as a follow-up in `tasks.md` under a `## Follow-ups` section after the planned tasks, with a one-line description, where it was seen, and the repro if any. Mention it at the checkpoint so the user can reprioritize. Only work on it when it blocks the current subtask; then say so and ask first.
- Follow-ups are done after the planned tasks, one at a time through the same loop, and before the change is archived. Do not archive a change with unchecked follow-ups unless the user explicitly drops or defers them (note it in `tasks.md`).
- Then pause. Ask for feedback, ask whether to create a commit, and ask for manual testing when the change touches sign-in, push notifications, live sync between the shared screen and phones, or other external integrations.
- Do not advance to the next unchecked subtask until the user responds or explicitly switches to batch mode.
- Use `openspec-checkpointed-implementation` for the execution loop and `implementation-checkpoint` for the pause and handoff.
