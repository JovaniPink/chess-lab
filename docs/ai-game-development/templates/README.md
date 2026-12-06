# Ready-to-adapt document templates

These files are inert examples. They are not installed agent skills, active repository
instructions, live MCP configuration, or completed evaluations.

## Choose a template

| File                                                                                             | Purpose                                                                        |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [inspect-game-repository.SKILL.md.example](inspect-game-repository.SKILL.md.example)             | Establish project state and a bounded next task                                |
| [implement-gameplay-increment.SKILL.md.example](implement-gameplay-increment.SKILL.md.example)   | Implement an authorized change and report its evidence                         |
| [review-game-playtest-evidence.SKILL.md.example](review-game-playtest-evidence.SKILL.md.example) | Separate observations, interpretations, and unanswered questions               |
| [AGENTS.md.example](AGENTS.md.example)                                                           | Adapt missing instruction sections without replacing existing project guidance |
| [evaluation-task.yaml.example](evaluation-task.yaml.example)                                     | Specify one repeatable model or agent task                                     |
| [evaluation-result.json.example](evaluation-result.json.example)                                 | Record a run; defaults deliberately remain not run                             |
| [engine-automation.yaml.example](engine-automation.yaml.example)                                 | Document integration selection and evidence; not executable configuration      |
| [playtest-report.md](playtest-report.md)                                                         | Capture a real session or clearly label a protocol review                      |

## Adapt and verify

Read the [local adoption profile](../README.md) and
[shared playbook](../ai-game-dev-agents-skills-guide-2026.md) first.
Fill project placeholders from observed configuration and existing decisions.
For a skill, select a discovery path documented by the intended client, inspect
existing names, and place the adapted content in its matching named directory as
SKILL.md only when adopting it deliberately. A file here will not be discovered
merely because its contents resemble a skill.

Check discovery, explicit invocation, a relevant implicit task, a negative task,
and behavior when required runtime tools are unavailable. Keep name and description
frontmatter portable; add client-specific metadata only when documented and tested.
The templates have been reviewed as documents, not validated as live invocations.

Use the repository's existing commands and evidence locations. Do not invent a
command, test pass, participant, build artifact, hardware fit, or permission grant.
Do not overwrite an existing AGENTS.md or CLAUDE.md with the generic example.
