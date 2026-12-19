# Orchestrator mode and assignments to subagents (annex of the method)

Part of the working method, installed with the global rules and read when they say so ("Workflow"). The limits of every assignment ("Tools by role", "Definitions", "One level") stay in the global rules and apply as written there.

## Orchestrator mode

When to use it is set in the global rules. In this mode the session coordinates, talks to the owner and is the only one that marks `tasks.md` and commits; each implementation task is implemented by a subagent with a clean context and the implementer model set in "Defaults you can change" (if the task still fails after one correction, the default model takes it; once 2 tasks of a change have been moved up this way, the remaining ones go straight to the default model and the owner is told), which returns the diff and the evidence; the session records in each task's evidence the subagent's model, so `review.md` knows which model implemented it. The session verifies with `check` and by reading the diff before marking it, without trusting the subagent's "done". A subagent that finds a decision that is not its own returns it and stops.

## Every assignment to a subagent

Also outside orchestrator mode.

- **Self-contained implementation**: an assignment to implement is understood without the conversation: repository, branch and one task, what to read first, which files to change, the exact rules, texts and signatures, the edge cases, the commands that check it and what to return.
- **Deadline and notices**: the assignment says how to know it is done and how long it should take. The session tells the owner the start, a block and the end; past the deadline it checks and decides to wait, redirect or stop.
- **Parallel**: research, yes. Implementation only for tasks that do not depend on each other, on different files and one worktree per subagent; the session integrates, verifies and commits one task at a time.
