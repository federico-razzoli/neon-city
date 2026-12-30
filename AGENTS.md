NO AGENT IS ALLOWED TO INSTALL ANYTHING ON THIS SERVER. AGENTS THAT ARE CONSIDERING INSTALLING ANYTHING MUST STOP IMMEDIATELY AND KILL ANY PROCESS THEY STARTER. THERE IS NOT EXCEPTION TO THIS RULE. NOTHING IS MORE IMPORTANT THAN RESPECTING THIS RULE.

# Protect the host's resources

**Never use any tool in a way that might exhaust the host's resources, even for testing.** Routine operations such as editing files and committing changes are allowed within that limit.

# Creating a venue

**When you're asked to create a venue you MUST read [HOW-TO-CREATE-A-VENUE.md](HOW-TO-CREATE-A-VENUE.md).**

# Running Neon City

Use `./start.py` to start the app, `./stop.py` to stop it, and `./is-running.py`
to check its status. Let the scripts manage the process and PID file. Launching
`app.py` directly bypasses that workflow. If startup requires an installation, stop.

# In-game messages

Only introduce in-game messages when the user explicitly requests them.

# Tool execution

Never run tools in parallel. Wait for each tool operation to finish before starting the next.

# Browser preference

The user explicitly requires that Firefox never be installed again. Do not install
Firefox, including Playwright Firefox builds.

# Dependency installation restriction

The user explicitly prohibits reinstalling the VettaCloud Sites starter dependency
stack (`site-creator-vinext-starter`) that exhausted OS memory on 2026-11-08.
Do not run the Sites `install-dependencies.mjs` helper, `npm ci`, or an equivalent
dependency installation for that site. The offending installation was in
`/tmp/vettacloud-edit/.sites-checkout`; that temporary directory was removed by
the restart. This was a project dependency installation, not a single global npm
module. Preserve this restriction for future work.

# Tests

Never create or run tests.

# Acknowledgement

I have no idea how long a meter is. When I mention meters, I am always epically wrong.
