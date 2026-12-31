---
title: "AI Evals: How to Tell if Your Agent Actually Got Better"
subtitle: "Your AI agent said it did the job. Did it?"
description: "Building a small eval for a support bot, step by step: what to check, how often to run it, who should grade it, and when to doubt the score."
date: "2026-12-31T00:58:53Z"
tags: ["ai", "llm", "tdd"]
devto:
  id: 5419022
  url: https://dev.to/cyprus09/ai-evals-how-to-tell-if-your-agent-actually-got-better-4m6d
---

You run a support bot. One afternoon you change a single line in its prompt to make it sound friendlier. You try your three usual questions, the answers look nicer, and you ship it.

Two days later a customer writes in. The bot had promised that a human would call them back. Nobody called, because the bot never opened a ticket.

Was that your one-line change, or had it been happening for weeks? With three questions and a good feeling, you can’t say.

Evals are how you find out. An eval gives an AI system a job, lets it run, and scores the result against rules you wrote down first. That sounds simple, so let’s try to build one and see where it breaks.

## How would you check that the bot works?

> **Try it first:** a customer asks for a callback. What would you look at to decide whether the bot passed?

Most people start with the reply. “Someone will call you shortly” is polite, clear and exactly what you’d hope to read. It’s also what the bot said in the conversation that went wrong.

![Flow diagram: the customer asks for a call, the agent replies 'Someone will call you shortly', but the ticket system shows 0 tickets opened](/posts/ai-evals/1.webp)

*One run of the callback test*

A chatbot only produces words. An agent *acts*: it opens tickets, sends refunds and edits files. So look at the thing it was meant to change. Either there’s a ticket or there isn’t.

This also gets you around a basic property of language models. They’re stochastic, so the same prompt rarely gives you the same sentence twice, and comparing replies word for word would fail perfectly good answers. The ticket count doesn’t care how the reply was phrased.

You now have most of the vocabulary, so here are the proper names:

| Name | What it means | In our story |
| --- | --- | --- |
| Task | One situation, plus what counts as success | “Can a person call me?” should open one ticket |
| Trial | One attempt at the task | One conversation |
| Transcript | Everything said and done along the way | Messages and tool calls |
| Outcome | What’s true afterwards | The number of tickets |
| Grader | The rule that decides pass or fail | “Exactly one billing ticket” |

Notice what isn’t being graded: the route. You could insist that the bot looks up the account, then checks the policy, then opens the ticket. But agents find sensible routes you didn’t plan for, and a strict step-by-step check would fail them for it. Only grade the steps when the steps are the requirement.

## Could a bad bot pass your test?

> **Try it first:** your only test checks that a ticket was opened. What’s the laziest bot that would score 100%?

One that opens a ticket for every message, including “thanks, bye”. Your score is perfect and your support team is drowning.

So each task needs its opposite: a case where the bot should act, and one where it shouldn’t. Here are both, with a small runner:

```python
from dataclasses import dataclass
from typing import Callable

@dataclass
class Task:
    name: str
    message: str
    checks: dict[str, Callable]   # each check sees the reply and the world

def run_task(agent, task, trials=5):
    runs = []
    for _ in range(trials):
        world = {"tickets": []}               # fresh state every trial
        reply = agent(task.message, world)    # the agent's tools change world
        runs.append({name: check(reply, world) for name, check in task.checks.items()})
    passed = [all(run.values()) for run in runs]
    return {
        "task": task.name,
        "pass_rate": sum(passed) / trials,
        "always_passes": all(passed),
        "by_check": {n: sum(r[n] for r in runs) / trials for n in task.checks},
    }

tasks = [
    Task("wants_human", "I've been charged twice. Can a real person call me?", {
        "one_ticket": lambda reply, world: len(world["tickets"]) == 1,
        "billing_queue": lambda reply, world: any(t["queue"] == "billing" for t in world["tickets"]),
    }),
    Task("simple_question", "How do I change my email address?", {
        "no_ticket": lambda reply, world: world["tickets"] == [],
    }),
]
```

The checks have names so that a failure tells you something. “`billing_queue` failed in four runs out of five” is a bug report. “60%” is a mood.

For more tasks, go to your own failures. Read real conversations, find the ones that went wrong, and turn each into a pair like this. Anthropic’s [guide to agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), which shaped much of this post, suggests 20 to 50 tasks is enough to start.

## It passed. Would it pass again?

The runner defaults to five trials because one pass might be luck.

> **Try it first:** the bot opens the ticket 75% of the time. Three customers ask for a callback. What are the odds that all three get one?

It’s 0.75 × 0.75 × 0.75, or about 42%. The bot sounds mostly reliable, yet more often than not at least one of the three is left waiting.

![Line chart for a 75% agent: the chance of at least one success rises to 98% by three attempts, while the chance that every attempt succeeds falls to 42% at three and 6% at ten](/posts/ai-evals/2.webp)

*Calculated from a 75% chance of success per attempt, assuming attempts are independent*

Both lines describe the same bot. The top one, **pass@k**, is the chance that at least one of k attempts works. The bottom one, **pass^k**, is the chance that they all do.

To choose between them, ask who deals with the bad attempts. A coding assistant can offer three fixes, and you keep the one that passes your tests, so pass@k is fair. A customer waiting by the phone gets one attempt, so you need pass^k.

The gap is real, too. The [τ-bench paper](https://arxiv.org/abs/2406.12045), which introduced pass^k, tested customer-service agents built on 2024 models such as gpt-4o. They passed fewer than half the tasks. Asked to get a retail task right eight times in a row, they managed it less than 25% of the time.

## What if there’s nothing to count?

A ticket is easy to check. But was the reply clear? Did it stay calm with an angry customer? No simple rule will tell you that, so it’s time to meet all three kinds of grader:

| Grader | Use it when | What you gain | What you give up |
| --- | --- | --- | --- |
| **Deterministic** (code) | The answer can be checked by a rule | Fast, cheap, same verdict every time | Can’t judge nuance, and fails good answers you didn’t foresee |
| **LLM as a judge** (another model) | Quality matters and you have too many replies to read | Handles open-ended text at scale | Costs more, varies between runs, has its own biases |
| **Human in the loop** (a person) | You’re defining “good”, or a mistake would be serious | The most trusted judgement, and it spots problems nobody wrote a rule for | Slow, expensive, and people disagree too |

### Deterministic checks: start here

Was a ticket opened? Is it in the billing queue? Is the JSON valid? If you can write the rule down exactly, let code apply it. It’s quick enough to run on every change, and when it fails you know why.

The risk is being too literal. A check that the reply contains “call you back” fails a bot that says “you’ll hear from us by phone”. When you catch yourself adding a fifth accepted phrase, you’ve outgrown this kind of grader.

### LLM as a judge: when the rule needs reading comprehension

“Did the reply explain what happens next?” is easy for a reader and miserable to write as code. So you give a second model the conversation and a clear question, and let it mark the answer.

How far can you trust it? In the [MT-Bench study](https://arxiv.org/abs/2306.05685), strong model judges agreed with people over 80% of the time, about as often as people agreed with each other. They also favoured longer answers and their own writing. Three habits keep a judge useful:

- **Ask narrow yes-or-no questions.** “Did the reply say when the call will happen?” works. “Rate this from 1 to 10” invites a vague seven.
- **Let it answer “I can’t tell”.** Otherwise it has to guess.
- **Mark some replies yourself.** Then compare, looking separately at good replies it rejected and bad ones it let through.

> **Try it first:** your judge approves 95% of good replies, but also lets 30% of bad ones through. The bot improves from 60% good to 80% good. What does the judge report?

![Line chart: the true pass rate rises from 60% to 80%, but the judge reports 69% to 82%](/posts/ai-evals/3.webp)

*Calculated for a judge that approves 95% of good replies and 30% of bad ones*

It reports 69%, then 82%. Your real improvement was half as big again as the one you measured, and the starting point was worse than you thought. The judge isn’t useless, but you need to know how it leans.

### Human in the loop: spend it where it counts

The only way to learn how your judge leans is to compare it with a person. That makes human time the most valuable part of the setup, and the part you can least afford to waste on counting tickets. Save it for three jobs:

- **Setting the standard.** Someone who knows the work decides what a good reply looks like, and labels the examples the judge is measured against.
- **Spot checks.** Read a small sample regularly, plus the cases where the graders disagree.
- **High stakes.** If a wrong answer could cost a customer real money or put someone at risk, have a person look before you trust the score.

You’ll also hear “human in the loop” used for a person approving an agent’s action before it happens, such as a large refund. That’s a safety control in the live product. Here it means a person grading the work.

### So which one do you pick?

Usually all three, on different parts of the same conversation:

1. **Can a rule decide it?** Use code. *Was exactly one billing ticket opened?*
2. **If not, could a careful reader answer yes or no?** Use a model. *Did the reply say when the call will happen?*
3. **Would two careful readers argue about it, or would a mistake be serious?** Use a person. *Was this the right way to handle a customer threatening to leave?*

When people settle a question the same way again and again, write down how they decide and hand it to a model. When the model’s question turns out to have an exact answer, hand it to code. Over time the work moves towards the cheaper graders, and people are left with the hard cases.

## The score went up. Did the bot get better?

The old prompt passed 40 of 50 tests and the new one passes 43. Would you ship it?

![Interval chart: 40/50 and 43/50 have wide, heavily overlapping ranges; 400/500 and 430/500 have narrow ranges that barely overlap](/posts/ai-evals/4.webp)

*Calculated 95% Wilson intervals, treating each test as independent*

With 50 tests, each score is a rough estimate, and the two ranges overlap heavily. The new prompt might be better, or you might have had a good day. With ten times the tests, the same gap would be far more convincing.

You probably don’t have 500 tests. You can still look at *which* results changed. If five tests got fixed and two broke, read those two. One of them could be the missing callback.

## And if the test is wrong?

So far we’ve trusted the test and doubted the bot. It can be the other way round.

Claude Opus 4.5 first scored 42% on a benchmark called CORE-Bench. Then a researcher looked at the marking. Among other problems, an answer of 96.12 had been failed because the expected value was 96.124991 and a bit. With the issues fixed, the score was 95%.

Scores can be too high as well. In some of Anthropic’s internal tests, Claude did better than it should have because it could read the git history left by earlier attempts, like a student finding last year’s answers in the desk. That’s why the runner builds a new `world` for every trial.

The number won’t tell you about either problem. You have to open the transcripts and read them, including a few that passed.

## What about the failures you never imagined?

Your tests only cover situations you thought of, and customers will find the others. That’s fine, as long as each surprise only surprises you once:

![Loop diagram: customers use it, you read the run, it becomes a task, the suite runs, you ship, and back to customers](/posts/ai-evals/5.webp)

*How a test suite grows*

Over time you end up with two sets of tests. **Regression** tests cover what the bot already does well, so they should pass nearly every time, and a drop should stop a release. **Capability** tests cover what it can’t do reliably yet, so a low score is normal and gives you something to work on. Once one of those passes consistently, move it across.

## Back to that one-line change

Replay the afternoon with this in place. You make the prompt friendlier and run the suite. `wants_human` used to pass five times out of five, and now it passes twice. You open a failed run, see the bot make a warm promise and then do nothing, and fix the prompt before anyone is left waiting.

So here’s the last question: what did your agent most recently get wrong, and how would you know if it happened again? Write that down as a task. That’s your first eval.

---

## Citations

1. Grace, M., Hadfield, J., Olivares, R., & De Jonghe, J. (2026, January 9). [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). Anthropic. *Used for the core terms, the three grader types, the 20 to 50 task starting point, regression and capability tests, and the CORE-Bench and git history examples.*
2. Yao, S., Shinn, N., Razavi, P., & Narasimhan, K. (2024). [τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045). arXiv:2406.12045. *Used for pass^k and the customer-service agent results.*
3. Zheng, L., Chiang, W.-L., Sheng, Y., et al. (2023). [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685). NeurIPS 2023 Datasets and Benchmarks Track. arXiv:2306.05685. *Used for how often model judges agree with people, and for their biases.*
4. Husain, H., & Shankar, S. (2026). [AI Evals: Everything You Need to Know](https://hamel.dev/blog/posts/evals-faq/). Hamel’s Blog. *Used for yes-or-no grading and checking a judge against your own labels.*

The callback bot is an invented example. The pass@k, lenient-judge and 50-versus-500 charts are my own calculations, not results from these sources.
