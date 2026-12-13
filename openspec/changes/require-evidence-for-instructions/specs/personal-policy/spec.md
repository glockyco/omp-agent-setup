# Spec Delta

## REMOVED Requirements

### Requirement: Reproduce and check a code defect

**Reason**: The skill it required was written to pass one synthetic trial. Its only addition, a regression test with every fix, was never the owner's requirement, and the rest repeats "Fix the shared cause" and OMP's own prompt.

**Migration**: Agents follow the policy's rule to trace a defect to its cause, fix it there and check the other places that share it.
