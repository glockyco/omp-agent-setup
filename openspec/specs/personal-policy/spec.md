# personal-policy Specification

## Purpose

Keep short personal instructions always available while leaving procedures to the skills and capability contracts that own them.

## Requirements

### Requirement: Preserve open todos

The personal policy SHALL direct agents to add requests or side tasks with `todo append` and update, finish or drop existing todos one by one. Agents SHALL use `todo init` only when no todo is open or after carrying every open todo into the replacement list.

#### Scenario: A request arrives during open work

- **WHEN** an agent receives a side task while todos remain open
- **THEN** the policy directs it to append that task without replacing the open list

#### Scenario: Replace a todo list

- **WHEN** an agent initializes a replacement list with open todos
- **THEN** every open todo is carried into the new list

### Requirement: Evidence before actionable claims

The always-applied personal policy SHALL direct agents to check the authoritative source using the smallest relevant check before making a claim someone might act on about code, tools, services, documents or people. It SHALL require labeling anything the agent could not verify as unchecked.

#### Scenario: A proposed action depends on a service capability

- **WHEN** the agent needs to claim that a service can perform an action
- **THEN** it checks the relevant authoritative interface or documentation before recommending the action
- **AND** it labels the claim unchecked if it cannot verify it

### Requirement: Short always-applied personal policy

The plugin SHALL keep always-applied rules short and point to the owner of each procedure. The personal policy SHALL retain host-native interface verification, durable storage and open todos when replacing the todo list. It SHALL NOT direct agents to log out of websites.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** the documentation and plain-prose rules retain their distinct guidance

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

#### Scenario: Leave website sessions open

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy contains no instruction to log out of a website or to check a logout

### Requirement: Autonomy contract

The always-applied personal policy SHALL state what agents do without asking: in-scope, reversible work, routine lookups, focused checks, local checkpoints and the next steps of a settled plan, including repairing or routing around a failing tool. It SHALL name what needs a person: an open material choice, an action a workflow or repository marks as needing approval, and input only the person can give. It SHALL give the reason for both sides.

#### Scenario: A plan already settles the next step

- **WHEN** a vault item, report or approved change already decides what to do next and the agent can do it
- **THEN** the policy directs the agent to carry it out and report the result
- **AND** not to ask the person to confirm the decision again

#### Scenario: A tool fails during the work

- **WHEN** a tool or route the task depends on fails
- **THEN** the policy directs the agent to try the alternate route or repair within scope and continue the independent work
- **AND** to ask only for the specific input or approval it cannot obtain itself

#### Scenario: An external effect needs approval

- **WHEN** a step publishes, deploys, sends, pays or changes shared or live state that a workflow or repository marks as needing approval
- **THEN** the policy directs the agent to prepare and verify the step and ask for that approval before taking it

### Requirement: Scope of autonomous work

The personal policy SHALL use the requested outcome, the affected audience or cases and the current phase to define what is in scope. Agents SHALL check the affected cases before calling a local change sufficient, because fixing one case can leave the requested result unmet. They SHALL search for where something like what they add or change already appears and update each place or name what they leave out.

#### Scenario: A fix covers one of several surfaces

- **WHEN** a requested change affects several pages, hosts or audiences and the agent has changed one of them
- **THEN** the policy directs the agent to check the others before reporting the request as done

#### Scenario: A new entry joins existing lists

- **WHEN** the agent adds an entry whose siblings appear on several pages or lists, such as an event listed by its zone and by a mechanics page
- **THEN** the policy directs the agent to find those places by searching for a sibling and to update each one or name the ones it leaves out

#### Scenario: The work is still about understanding

- **WHEN** the person is still exploring a problem and has not asked for a change
- **THEN** the policy directs the agent to report findings and options instead of acting on one of them

### Requirement: Continue from settled decisions

The personal policy SHALL direct agents continuing earlier work to read the current artifact and its plan or handoff, and when those do not settle a question, the OMP history of the host that ran the work, before reopening a decision or reporting what remains. Agents SHALL carry the latest explicit answer forward within its scope, because the person should only resolve what is still open.

#### Scenario: A question was answered in an earlier session

- **WHEN** a question the agent would ask was answered in an earlier session on either host
- **THEN** the policy directs the agent to find and apply that answer instead of asking again

### Requirement: Specs evolve with the system

The personal policy SHALL treat a spec, plan or design as the current understanding of the system, not a fixed contract, including the details of a plan the person approved. When live data, changed circumstances or better project context show that it is wrong, agents SHALL update it in the same change as the code, the way they update a test. They SHALL ask first only when the update gives up an outcome the person asked for or reverses an answer they gave themselves.

#### Scenario: Live data contradicts a spec's choice

- **WHEN** a spec prescribes a field or method and live data shows that it misidentifies what the spec was meant to identify
- **THEN** the agent changes the spec together with the code and names the evidence
- **AND** it does not keep the choice only because the spec names it or the person approved the plan that contains it

#### Scenario: The fix reverses the person's own answer

- **WHEN** correcting a spec would give up what the person asked for or reverse an answer they gave themselves, such as a recorded owner decision
- **THEN** the agent shows the evidence and the proposed change and asks before applying it

### Requirement: Close out against the actual state

Before reporting completion, agents SHALL compare every requested result with the actual artifact, service or task state and finish the authorized final steps. They SHALL report a checkpoint as a checkpoint and name any missing result, verification or approval. When asked what remains, they SHALL report open work from its authoritative source within the requested scope.

#### Scenario: Asked what is left

- **WHEN** the person asks what is left on an item that has a vault note
- **THEN** the policy directs the agent to list every open task in that note, not only the ones the session touched

#### Scenario: An upgrade needs running sessions restarted

- **WHEN** an agent installs a plugin release that running sessions only load after a restart
- **THEN** it restarts the idle sessions or names the ones it left running before reporting the release as in effect

### Requirement: Fix the shared cause

For a defect or a correction that could recur, the personal policy SHALL direct agents to trace it to the behavior or instruction that produces it, fix it where that cause lives and check the other places that share it, because a local patch leaves the same failure elsewhere.

#### Scenario: The person corrects a recurring mistake

- **WHEN** the person corrects behavior that an instruction or a missing fact produces
- **THEN** the policy directs the agent to record the fact with its reason in the layer that owns it
- **AND** to check one case that used to fail in a fresh session

### Requirement: Reproduce and check a code defect

The personal policy SHALL point to a `fix-defects` skill for defects in code. The skill's description SHALL match a request to fix a reported bug, wrong output or failure. The skill SHALL direct agents to add a test that reproduces the reported case and fails without the fix, and after the fix to run that test, the page or command where the person saw the defect and the other callers of the changed code, because reasoning about a fix does not show what the person sees.

#### Scenario: A reported defect in shared code

- **WHEN** the person reports a wrong value on one page and its cause is code that other pages share
- **THEN** the agent fixes the shared code and adds a test with the reported case that fails without the fix
- **AND** it runs that test and every page that uses the shared code before reporting the fix

### Requirement: Managed working style

The plugin SHALL deliver the working-style rules that apply in every repository, so both hosts load the same text from a versioned source. Agents SHALL NOT depend on an unmanaged per-host rules file.

#### Scenario: A session starts on either host

- **WHEN** OMP starts on the Mac or on Korolev with the manager-installed plugin
- **THEN** the system prompt carries the same working-style rules on both hosts
