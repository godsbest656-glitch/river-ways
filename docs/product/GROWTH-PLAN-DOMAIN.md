# Growth plan domain contract

The first planning capability converts reviewed, evidence-backed diagnostic opportunities into a draft work plan. It is a deterministic domain module, not an autonomous execution engine.

## Inputs

Each opportunity must already have a non-empty title, a supported priority band (high, medium, later) and a positive integer rank. The diagnostic layer remains responsible for validating evidence and calculating priority scores. This module does not infer missing evidence or recalculate unsupported claims.

The plan requires an explicit ISO date (YYYY-MM-DD) and a horizon from 7 to 90 days. The default is 30 days.

## Generated draft

Every opportunity becomes a proposed task with:
- stable plan-local identifier and source opportunity title;
- a concise validation-first task description;
- priority band and opportunity rank;
- suggested start and due dates inside the plan horizon;
- backlog status and no assumed owner or success measure;
- an explicit requiresApproval=true gate.

The schedule is a planning scaffold, not a delivery promise. A human must confirm scope, owner, measure, dependencies and timing.

## Editing contract

updatePlanTask returns a new plan without mutating the original. Only task title, description, dates, status, owner and success measure can be edited. Task identity and approval requirements are protected. Supported states are backlog, ready, in_progress, blocked and done.

validateGrowthPlan checks plan metadata, unique task IDs, task states, date ranges, owner/measure types and the approval gate.

## Safety boundary

This module does not publish content, send outreach, change advertising budgets, connect accounts, delete data or mark tasks complete automatically. Future execution integrations must use separate permissioned tools, auditable approval requests and explicit human decisions.
