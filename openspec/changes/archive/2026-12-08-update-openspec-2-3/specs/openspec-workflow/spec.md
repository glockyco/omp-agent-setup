## ADDED Requirements

### Requirement: Project lifecycle actions are not part of installed workflows

Installed OpenSpec skills SHALL NOT execute project-configured lifecycle actions for create, apply or archive. Lifecycle metadata SHALL NOT change the workflow's authorization, scope or completion checks. The skills MAY use CLI-supplied project context and operation guidance, and answer explicit requests to inspect configured actions using read-only commands.

#### Scenario: A project configures actions for a workflow

- **WHEN** the selected project or store returns lifecycle actions in creation, apply or archive instructions
- **THEN** the installed workflow proceeds without running either automatic or suggested actions
- **AND** it keeps the requested scope and existing approval and completion checks

#### Scenario: A project supplies invalid lifecycle metadata

- **WHEN** a supported instruction lookup returns valid workflow inputs together with a lifecycle configuration error
- **THEN** the installed workflow does not treat the lifecycle error as a failure of root selection, apply readiness or archive completion

#### Scenario: Inspect configured actions

- **WHEN** someone explicitly asks which lifecycle actions are configured
- **THEN** OpenSpec help may inspect the selected project's or store's action list without running an action or changing its configuration

### Requirement: Creation instructions supply project context

Before scaffolding, proposal and authorized explore capture SHALL obtain project context and confirm root selection using the selected root's read-only creation instructions. They SHALL preserve the selected store and stop on an unresolved root. Project context SHALL constrain planning without changing what the workflow is authorized to do.

#### Scenario: Capture a new change in a registered store

- **WHEN** someone asks to create a change in a selected store
- **THEN** the workflow reads creation instructions with that store's flags and checks the resolved root before scaffolding
- **AND** it applies the returned project context without writing outside the approved planning scope
