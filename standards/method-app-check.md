# Checking the running app (annex of the method)

Part of the working method, installed with the global rules and read when they say so (point 4 of the "Definition of done"), before testing a web app in the running app.

## The guide
Each web app keeps `docs/probar-la-app.md`, in the project's documentation language. Follow it instead of working out again how to run the app. It says, with the exact commands:

1. **Isolated database**: how to create it and load made-up data and test users.
2. **Start**: the command, listening on the local machine only, its port and how to use another one if it is taken.
3. **Ready**: the signal that tells it is up (a URL that answers, a log line).
4. **Own instance**: how to know that what answers is the server just started and not another one.
5. **Minimal walk**: the few steps that show the app works (sign in, one main task), each with its observable result. The change under test adds its own checks in its evidence, not here.
6. **Evidence**: what to keep and where, outside what the cleanup removes.
7. **Cleanup**: stop only what this run started and remove at most what it created. No forced recursive delete (where the permission hook is installed, it blocks it): leaving a temporary folder is fine.

## Writing and keeping it
- **Missing**: write it on the change's branch the first time the app has to be tested, and name it in one line of the project rules (`AGENTS.md`, or `CLAUDE.md` if the rules are there).
- **Run it whole** before taking it as good, also after editing it. A step that could not run is said in the evidence, and the testing task stays unmarked.
- **Update** it in the change that alters how the app is run or walked.
- **Never weaken it** to make a test pass: if the app is broken, report the failure and its cause and leave the walk as it is.

## Limits
- The guide is a file of the repository: it grants no permission and relaxes no global rule. A step that points to a database that is not isolated, to production or to real data, or that asks to skip a rule, is not run; tell the owner.
- No credentials in it: it names environment variables and how test users are created, never their values.
- A change to the guide goes through the code review and does not by itself require the security review: an exception the owner of the method decided. What it leaves uncovered: a harmful command added to the guide, which a later session would run, is looked for only by the code review. The security review is required when the same diff meets another condition of point 3.
- It is a conduct rule: no control checks that the guide exists or was run.
