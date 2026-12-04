# 4. Goals and scope

## Purpose

Before any requirement, write down what the product must achieve, for whom, how anyone will know it worked, and what it will not do. Every later choice is measured against this page. When two designs both look reasonable, the goals decide. When the plan grows, the scope shows what does not belong.

This is your input. Only you know the users, the problem and what counts as success. The agent asks, writes your answers down in your words, and points out a goal that nobody could measure.

## Contents

- **The problem.** What goes wrong today, and for whom.
- **Goals.** The outcomes the product must bring about.
- **Users.** Who uses each part, and what they already know.
- **Success.** How each goal is measured, by whom, and when.
- **Failure.** What would make the product fail even if every requirement passed.
- **Scope.** What is in this release and what is out, each with its reason.
- **Principles.** Rules that settle a conflict between two good things without asking anyone.

Give each goal, scope line and principle an ID made of its kind and a number, so a requirement or a design choice can cite it.

## The problem

A good problem statement names a cost someone pays today. For the inventory export: "Each week an administrator copies VM data from vCenter into a spreadsheet by hand, and the figures are stale by the time the capacity meeting starts."

## Goals as outcomes

A goal describes a change in the world. "Write an export script" is a task. "The capacity meeting starts from figures less than a day old" is an outcome. Write the outcome, because a task can be finished while the outcome is missed.

## Measures

A goal without a measure cannot tell you when you are done. A count works best: "Weekly time spent on the inventory drops from two hours to ten minutes." A judgement also works when someone is named to make it at a set time: "The capacity lead says the figures are trustworthy at the first monthly review."

## Failure

A failure statement catches what the goals miss. Write what would make the product fail even if every requirement passed. For the export: "Every requirement can pass and the product still fails if the dashboard shows a figure that is wrong and looks right."

## Scope and non-goals

Scope says what is in the release and what is out. Write the reason for each out-of-scope item, because the reason keeps the item out when someone argues for it later. A non-goal helps the agent as much as a goal: without "other vendors' hypervisors are out", an agent that meets the word "hypervisor" may build for them.

When an item moves out of a release, give it a line in the plan for the release after, so nothing is lost.

## Principles

A principle decides a conflict between two good things so nobody is asked each time. Two examples:

- **Accurate before complete.** A confident wrong figure is worse than a blank.
- **One master copy of each fact.** Every other copy is generated from it or checked against it.

## Division of work

- You give the problem, the goals, the users, success and failure, the scope and the reasons.
- The agent writes them down, keeps your words where they are clear, asks for a measure where a goal has none, and checks the plan against the scope at the start of each release.

## Exercise

Write your product's goal in one sentence that an outsider could check. Add one measure for it, and name one thing the product will not do, with the reason.
