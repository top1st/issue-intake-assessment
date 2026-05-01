# Practical assessment — Issue Intake & Smart Summary

## Goal

Build a working **Issue Intake and Smart Summary** system for a support or operations team. Show **clean backend structure**, **sensible data handling**, **basic AI/automation** (LLM **or** structured rules-based fallback), and an **API or UI** that is easy to exercise.

## Functional requirements

1. Users can submit an **issue** with at least: **title**, **description**, **priority**, **category**, **status** (you may default status on create).
2. **Persist** issues in a **relational or document** database; briefly justify your choice in your write-up.
3. **List** issues with **filters** by **status**, **category**, and/or **priority**.
4. Each issue has a **generated short summary** and a **suggested next action**, from an **LLM** or a **clear rules-based** fallback when no AI service is available.
5. **REST API**: create, list, view (single), update.
6. **Validation**: reject incomplete or invalid input with **clear errors** (appropriate HTTP status + message body).
7. **Business rule**: **overdue** and/or **high-priority** issues are **flagged for escalation** (e.g. boolean you return and store); define “overdue” in your README.
8. **Interface**: a **basic web UI** is preferred; a documented API-only demo is acceptable if the README explains how to test.

## What to submit

- Working source code  
- **README** with setup steps  
- **Sample data or seed script**  
- Short **architecture / key decisions** note  
- Short **“what I would improve with more time”** note  

## Suggested timebox

**2–4 hours** unless your recruiter specifies otherwise.

## Evaluation areas

| Area | We look for |
|------|-------------|
| Code quality | Structure, readability, naming, maintainability |
| Backend / API | Clear routes, validation, errors, update flow |
| Data | Reasonable schema and correct persistence |
| AI / automation | Useful summary/action, graceful fallback, practical integration |
| Problem solving | Sound assumptions, practical trade-offs |
| Communication | Clear README and trade-off explanation |

(This repository is a **reference implementation** you may use as inspiration; your submission should be **your own** work unless the instructions say otherwise.)
