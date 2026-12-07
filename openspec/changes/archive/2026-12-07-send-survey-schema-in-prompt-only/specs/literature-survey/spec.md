# Spec Delta

## ADDED Requirements

### Requirement: Answer schema in the prompt

The survey commands SHALL state the JSON schema of each expected answer in the prompt of its request and SHALL NOT ask the gateway for structured output, because the gateway refuses that for model roles whose provider lacks it.

#### Scenario: Gateway refuses structured output

- **WHEN** the gateway answers every request for structured output with status 400
- **THEN** the `run` command still gets its plan and its screening answers and ends as done
