# Teach a reader starting from zero

Assume this vault is the reader’s only textbook. Read the actual page in order, including the landing point of every deep link. A working link alone cannot teach a concept.

1. Start with a person, a concrete input, and the result they expect. Show the simplest attempt. Change one input so the reader sees why the new idea matters. Give the idea its technical name after showing the need.
2. At first use, explain each unfamiliar word in ordinary language. Read new punctuation aloud and trace one line with actual values. Link the exact section that explains it further. Put shared vocabulary in Programming Fundamentals and language rules in their language. Follow prerequisites until the reader can start without searching outside. Avoid circular definitions.
3. For a Saffron food delivery example, say who clicked what, what one record contains, which field changes and what the person sees. Show a failure and a check with a different input. Separate project choices from language guarantees. Never paste the same project preface into unrelated pages.
4. Ask for one prediction before revealing the result. Explain the tempting wrong answer with a counterexample. Finish with a small variation the learner can solve unaided and a worked answer.
5. For each question specify starting information, goal, answer shape and constraints. Give a first hint that prompts an observation and a second step that teaches the rule. Separate the worked explanation from hints. Walk the sample to its outcome and explain a near miss. Preserve every published ID, accepted solution and reward. Check what is visible before answering, after a mistake and after success.
6. For each source distinguish the exact claim supported by a quote from the example invented to teach it. Link back to the pages using the claim. Keep original dates and evidence when adding navigation.
7. Review each page and question individually. Can someone explain every symbol, predict the example and spot the failure using only this page and its links? Track unfinished reviews separately from automated formatting, link and schema checks. Never count mechanical edits as teaching rewrites.

## The running project

Use [[_Saffron]] as the shared project. Open the project guide and read the delivery lab in `apps/docs/src/app/saffron` before writing a connected example. Start with a decision the learner can try, like changing a topping, removing a bowl at the free-delivery threshold, retrying checkout or tracking a late courier. Show the receipt, screen or record before and after. Define units, who controls each change and which assumptions are local to a toy example. A one-per-customer special needs an explicit reason. Keep the ordinary basket repeatable.

Choose a familiar everyday example when it makes the idea easier. A technical term like a background job keeps its technical meaning. Check the story, sample data, code, diagrams, answer, hints and test results together. Never carry an old test result over as verification of a changed example.

## Links that teach

Follow the prerequisite and preview rules in AGENTS.md for every lesson and assessment. A section’s opening paragraph also teaches on hover, so name the thing, give its meaning and show a small example before introducing more terms. Use [[Note#Heading|the words the reader sees]]. Check the rendered preview and the destination in context. Avoid placing the solution to a question in its prompt or preview.

## Teach a decision through several applications

Write a full chapter for every concept and how-to. The short preview exists so a reader can decide which link to open. Follow it with the complete reasoning and practice. A paragraph, catalogue entry, 80/20 excerpt, quiz or extra exercise attached to an old explanation cannot close a teaching gap by itself. Keep long coherent chapters together. Add a linked companion when a branch merits its own prerequisites, lab and recovery path.

1. **Start from zero.** Walk a novice through the smallest real input, every piece of unfamiliar notation, where the data lives and the first visible result. Give an installation or paper setup that starts empty. Document sample inputs, expected output and reset. Test a wrong first attempt and the repair.
2. **Make variations earn their place.** Work through a complete application, then transfer the idea to a second domain with a genuinely different constraint. Include a third case where a plausible solution fails or the feature should be omitted. Use an actual public implementation, repository fixture or cited official example alongside the teaching cases. Identify invented scenarios explicitly. Never portray synthetic evidence as a company incident.
3. **Compare alternatives under the same conditions.** State the invariant, what each approach assumes, who owns state and what the user can observe. Implement competing approaches or calculate them on the same data. Change a requirement until the preferred approach changes. Include the cost of switching, the default behaviour, relevant options, interaction with other features and version boundaries.
4. **Teach diagnosis.** Give the reader symptoms before the cause. Include at least two plausible explanations, evidence that separates them, the smallest reproducer, a repair and a regression check. For a live system explain containment, safe rollback, what can be recovered and which claims remain uncertain. For theory use a counterexample, a competing explanation, assumptions and a falsifiable check.
5. **Go to the mechanism.** Trace what the runtime, protocol, database or algorithm actually does. Where relevant include ownership, scheduling, ordering, concurrency, resource bounds, failures halfway through, retries and degraded behaviour. Show which assumptions an abstraction hides. Distinguish a documented contract from version-specific implementation evidence. Follow the repository's separate opt-in rule for named nerd notes.
6. **Make the learner act.** Require independent construction, diagnosis and a design choice with changed constraints. Give enough starting evidence to solve each without reading an answer. Hide the worked solution and the reasons for rejecting alternatives. Include explicit acceptance checks and a near miss. Vary data, failure point and application. Keep every linked solution useful when opened in isolation.
7. **Review from both ends.** Start once with no experience and once with a production symptom. Follow each path through prerequisites, worked reasoning and independent practice. If either path needs an outside search, add the missing instruction and exact link. A successful build measures rendering. Review teaching and executable behaviour separately.

## Coverage belongs to each concept

There is no maximum chapter length, example count or time to read. Keep teaching until a beginner can build the feature, reason about its internals, identify a problem from incomplete evidence, defend a design change and recover a real system. Senior-level reasoning belongs in every chapter. Separate opt-in research notes may go further. Headings, summaries and previews help readers navigate the complete explanation.

Before drafting, make a working table for **each substantive operation**, even one nested in a larger chapter. Walk its current official guide, reference, options, examples, linked platform contracts, release changes and troubleshooting pages. Record each distinct behavior, default, supported environment, incompatibility and consequential combination. Map each to the exact section that teaches it, the example that demonstrates it and the check that would fail if it disappeared. Account for exclusions with evidence. Leave unresolved rows open. Follow new dependencies until the reader can finish the task.

Give **each operation multiple full stories**. Several examples elsewhere in the chapter cannot cover an operation taught only once. Move from the simplest working case to different applications, competing designs, interaction with adjacent features and a production failure. Keep adding cases while a change in constraints affects implementation, observable behavior, diagnosis or recovery. A list of situations, option table or renamed snippet earns no credit by itself. Combine equivalent cases and explain why they behave alike. Include a map of cases in large chapters.

For each story show the user action, starting records, code or calculation, intermediate evidence, visible outcome, changed condition, wrong prediction, correction and regression test. Ground at least one path in a real application with an exact file and symbol or a pinned upstream example. Identify which details are observed, guaranteed, or invented for teaching. Let readers follow the same value across boundaries and return via precise links. Teach the integration locally even when another chapter owns the dependency.

Review by deleting one story mentally. Which skill or possible failure would the reader lose? If none, replace the repetition with an uncovered case. Now open any option or nested heading directly. If the reader can copy it but cannot predict when it breaks, explain why and choose an alternative, keep writing. Apply the [worked coverage tests](enrich/review.md#follow-one-operation-through-an-application) before closing a row.

## Read the chapter with the practice hidden

Temporarily hide questions, exercises, answer callouts, code blocks, diagrams, summaries and links. Read the remaining narrative in order. Can a beginner reconstruct why the abstraction exists, what it represents, who owns each value, how it changes and where the explanation stops applying? Rewrite the first missing explanation in the body before adding practice. An answer key cannot be the first place a concept is taught.

Work through a decision in slow motion. Explain the attractive simpler model and show precisely where it gives the wrong prediction. Carry the same values into a second setting, changing one constraint that makes a different approach sensible. Explain what the reader could observe to distinguish the two. Choose the details that matter for this subject. Avoid a recurring set of generic paragraphs.

Restore the examples. Explain the relationship between each important line and the mechanism before asking anyone to run it. A command transcript demonstrates an outcome. The surrounding prose must explain what caused it, what else could produce it and which conclusion the evidence supports.
