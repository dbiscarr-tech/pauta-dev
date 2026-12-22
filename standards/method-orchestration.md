# Orchestrator mode (annex of the method)

Part of the working method, installed with the global rules and read when they say so ("Workflow"). The limits of every assignment ("Delegation") stay in the global rules; how to write one is in `method-delegation.md`.

## Orchestrator mode

When to use it is set in the global rules; an agent without subagents does not use it and applies the change itself. In this mode the session coordinates, talks to the owner and is the only one that marks `tasks.md` and commits; each implementation task is implemented by a subagent with a clean context and the implementer model set in "Defaults you can change" (if the task still fails after one correction, the default model takes it; once 2 tasks of a change have been moved up this way, the remaining ones go straight to the default model and the owner is told; that correction and the default model's runs count as attempts of the same check, "Stuck checks"), which returns the diff and the evidence; the session records in each task's evidence the subagent's model, so `review.md` knows which model implemented it. The session verifies with `check` and by reading the diff before marking it, without trusting the subagent's "done".
