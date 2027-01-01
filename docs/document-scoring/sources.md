# Public examples for calibration

[Comparison](README.md) · [Rubric](rubric.md)

These are original public artifacts. The ten local sets are independent exercises. I found one explicit intent/spec pair and several useful examples under other names. Adoption and writing quality are different questions. I did not verify whether any document caused a project to succeed.

| Public artifact | Pattern worth testing | Implication for a scorer |
| --- | --- | --- |
| IntentMade [intent](https://github.com/kbak/intentmade/blob/main/docs/intent.md) and [spec](https://github.com/kbak/intentmade/blob/main/docs/spec.md) | The operator's authority is an outcome. Issue content, approval timing and ownership appear in requirements linked back to that outcome. | Match requirements to promises. Accept natural-language links when IDs are absent. |
| [Plant 3D measurement spec](https://github.com/happyrust/plant3d-web/blob/main/specs/001-measurement-pick-sources/spec.md) | A reviewer can show a point source independently of using it for snapping. Scenarios vary the controls. | Test boundaries between similar operations. |
| [Microsoft community app sample](https://github.com/microsoft/CommunityManagement-Sample-Spec-Kit/blob/main/specs/016-mobile-app/spec.md) | Browsing and responding to events are separate prioritized stories with acceptance scenarios. | Check whether the first slice is independently useful. This is a sample project. |
| [GitHub Spec Kit template](https://github.com/github/spec-kit/blob/main/templates/spec-template.md) | Encourages independently testable stories and measurable outcomes. | Empty headings or placeholder text provide no evidence. |
| [OpenAI Symphony specification](https://github.com/openai/symphony/blob/main/SPEC.md) | Separates problem, goals, exclusions, operating concepts and component responsibilities within one document. | Assess the role of a passage even if the filename differs. |
| [Spec Kit workflow implementation plan](https://github.com/twbrandon7/spec-kit-workflows/blob/main/specs/001-github-action-specify/plan.md) | Lists execution context, permissions, branch selection, file scope, syntax checks and later revisions. | A syntax checker cannot establish that the workflow comments on the intended issue. Look for behavior-level evidence. |

## Spot checks on original material

These are deliberately narrow ratings of cited passages. A whole-project score would need a matched pair at the same scope.

- **IntentMade, operator control — I1 2/2.** The [operator section](https://github.com/kbak/intentmade/blob/main/docs/intent.md#keep-the-operator-in-control-of-work) identifies the affected role and the risk of later edits changing approved work. The specific digest algorithm belongs in the spec.
- **Workflow plan, execution mechanism — P2 2/2.** Its [summary and technical context](https://github.com/twbrandon7/spec-kit-workflows/blob/main/specs/001-github-action-specify/plan.md#summary) connect a label event to agent execution, a branch-specific output and issue feedback.
- **Same plan, testing entry alone — P3 1/2.** Its [testing entry](https://github.com/twbrandon7/spec-kit-workflows/blob/main/specs/001-github-action-specify/plan.md#technical-context) covers workflow syntax. Add a two-issue fixture proving the intended issue alone receives feedback. This rating concerns the entry alone, not tests elsewhere in the repository.

The project-specific evidence for each of the ten cases appears in its local specification and is linked from the [case index](README.md).
