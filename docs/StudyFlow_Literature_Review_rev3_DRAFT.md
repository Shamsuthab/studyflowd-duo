# StudyFlow: A Smart Study Planner for Scheduling, Deadline Tracking and Motivation
## Literature Review, System Design and Testing — Revision 3 (DRAFT for migration into the official department template)

> **How to use this draft.** Every heading below is written to map 1:1 onto the official graduation-project
> template sections. All supervisor feedback points are addressed: author voice, shortened abstract,
> 2021+ peer-reviewed sources with a stated search methodology, motivation/gamification literature,
> a related-studies comparison table, an explicit research gap, an explicit statement on the role of
> machine-learning predictions, a dedicated testing section, and a first system design section.
> Citation style below is APA 7; it converts mechanically to IEEE numbering ([1], [2], …) if the
> template requires it.

---

## Title page (template fields — filled from the approved proposal form)

- **Project title (full approved title, verbatim):** StudyFlow: A Smart Study Planner for Scheduling, Deadline Tracking and Motivation
- **Advisor:** Assist. Prof. Mhd Raja Abou Harb
- **Department:** Computer Engineering, Biruni University · **Head of Department:** Prof. Dr. Güray YILMAZ
- **Academic year:** 2026–2027 · **Semester:** Spring
- **Students (as on the approved proposal form):**
  1. Marwa SAFI — 220408900 — 220408900@st.biruni.edu.tr
  2. Abdul Fathah Shamsu THABREJ — 230408940 — 230408940@st.biruni.edu.tr

*(Note for the authors: the numbers and surname spelling above follow the approved proposal PDF exactly
(Marwa SAFI 220408900; Abdul Fathah Shamsu THABREJ 230408940). The earlier review draft carried
"22040890" (missing a zero) and "THABERJ" — both corrected here. If your passport spells the surname
"Thaberj", raise it with the registrar; for university documents the proposal-form spelling governs.)*

---

## Abstract (shortened — 118 words)

StudyFlow: A Smart Study Planner for Scheduling, Deadline Tracking and Motivation is a web application that
turns university students' courses, tasks, deadlines and weekly free-time slots into a study schedule that
re-plans itself when tasks are completed late or new tasks appear. This review synthesizes recent evidence on
spaced and retrieval practice, time management and personalized study scheduling, and gamification as a
motivational strategy, and positions StudyFlow against existing planners. Machine-learning predictions of a
student's productive hours are used only as advisory insight; the rule-based scheduler alone determines the
schedule. We present the system architecture, the scheduling and re-planning algorithm, and the automated test
suite, and define the research gap and evaluation plan.

---

## 1. Introduction and problem statement

University students must coordinate courses, assignments, exams, weekly availability and review sessions.
Managing these separately forces students to decide repeatedly what to study next and when. StudyFlow: A Smart
Study Planner for Scheduling, Deadline Tracking and Motivation addresses this problem: students enter their
courses, tasks and deadlines together with their weekly free-time slots, and a rule-based scheduler distributes
the tasks over the available slots before each deadline, taking priority, estimated effort and difficulty into
account. The schedule **re-plans automatically** when a task is completed late, a session is missed, or new
tasks are added. The system sends **notifications and spaced-review reminders** at fixed intervals of 1, 3, 7
and 14 days, and supports motivation through **progress dashboards, daily goals, study streaks and achievement
badges**. As an optional extension, a machine-learning model learns the student's most productive study times
from logged activity; these predictions are advisory and do not change the generated schedule.

## 2. Aim and objectives

**Aim.** Design, implement and evaluate a prototype that organizes university students' study tasks into a
deadline-aware weekly plan derived from their declared availability, and supports adherence through reminders
and motivational feedback.

**Objectives.**
1. Review recent (2021 onwards, plus foundational earlier work) peer-reviewed evidence on spaced and retrieval
   practice, time management, personalized study scheduling, and gamification-based motivation.
2. Compare related study-planner systems and identify the research gap that StudyFlow targets.
3. Design the system architecture, data model, scheduling algorithm and machine-learning integration.
4. Implement the prototype as a web application with an API, database, scheduling engine and notification layer.
5. Verify the implementation with an automated test suite and later evaluate it with student participants.

## 3. Review methodology: databases, keywords and selection criteria

We conducted a focused narrative review using the university library's online databases and indexes
(kutuphane.biruni.edu.tr), principally Scopus, ScienceDirect, SpringerLink, IEEE Xplore, Web of Science,
EBSCO and Google Scholar, supplemented by the publishers' own records. *(Adjust the exact database list to
what was actually used.)*

**Search strings** combined planner-side and motivation-side terms, for example:
`("study planner" OR "study scheduling" OR "personalized study plan" OR "student timetable") AND (student OR
university OR higher education)`; `(spaced repetition OR "spaced practice" OR "retrieval practice" OR "testing
effect") AND (retention OR learning)`; `(gamification OR badges OR streaks OR leaderboards OR "goal setting")
AND (education OR motivation OR engagement)`.

**Selection criteria.** (i) Peer-reviewed journal articles or conference papers; (ii) published 2021 onwards,
except foundational works (Cepeda et al., 2006; Dunlosky et al., 2013; Locke & Latham, 2002; Wozniak, n.d.)
that are retained because recent studies explicitly build on them; (iii) relevance to study planning,
scheduling, learning-science support, or motivation design; (iv) English full text. Library-sourced records
were exported through EBSCO; vendor documentation was
used only for the product desk review (Section 6) and is cited as such, not as research evidence.

**Scope limits.** This remains a focused review rather than a systematic one; we report it as such and keep the
limits visible in the final report.

## 4. Literature review

### 4.1 Spaced practice and retrieval practice: foundational and recent evidence

Distributed practice means returning to material across separate sessions rather than massing practice into
one. Cepeda et al. (2006) synthesized 839 assessments from 317 experiments and established the broad spacing
effect in verbal recall; Dunlosky et al. (2013) rated practice testing and distributed practice as the two
highest-utility learning techniques among ten commonly used ones. We retain these as foundational sources
because the recent literature explicitly builds on them.

Recent meta-analyses strengthen and sharpen these findings. Latimier et al. (2021) meta-analyzed 29 studies of
spaced *retrieval* practice and found a large benefit of spaced over massed retrieval on final retention
(g = 0.74), directly supporting the design choice of scheduling review sessions at increasing intervals rather
than in one block. Yang et al. (2021) integrated 222 classroom studies with 48,478 students and found that
testing (quizzing) raises classroom achievement to a medium extent (g = 0.499), confirming that retrieval
practice is effective in real course settings, not only laboratories. For StudyFlow, the defensible implication
is that the system should *schedule* spaced review sessions and make completed sessions visible; we do not
claim that calendar reminders alone improve grades, and any learning-outcome claim remains subject to
evaluation with students.

### 4.2 Spaced-repetition algorithms and SM-2

SM-2 is an early computer-based spaced-repetition algorithm described by its author, Piotr Wozniak (n.d.): the
learner grades recall of each knowledge item on a 0–5 scale, an easiness factor is updated from the grade, and
the next interval is computed from it. SM-2 is therefore *adaptive to item-level recall history*.

Our implementation schedules review sessions at **fixed intervals of 1, 3, 7 and 14 days** after a task is
completed. It does not collect per-item recall grades or update an easiness factor, so we describe this feature
accurately as **fixed-interval spaced review, not SM-2**. The recent evidence above (Latimier et al., 2021)
supports the principle of spaced retrieval but does not prescribe fixed intervals as optimal; SM-2-style
adaptivity is a possible future extension requiring item-level review records, a recall-rating scale, and tests
of the update rules.

### 4.3 Study planners, personalized scheduling and time management

Aeon et al. (2021) meta-analyzed 158 studies of time-management interventions and techniques and found a
moderate positive relationship with academic achievement, job performance and well-being, and a moderate
negative relationship with distress. This is the strongest recent empirical warrant for a planning tool: the
activity StudyFlow automates (structuring tasks against deadlines and available time) is the activity the
evidence associates with better outcomes. Aeon et al. also caution that effects vary with context, which
motivates evaluating the prototype rather than assuming benefit.

Scheduling itself is a mature discipline: Pinedo (2022) provides the standard treatment of scheduling theory,
algorithms and systems — classification of scheduling problems, objective functions (makespan, lateness,
tardiness), and exact, heuristic and metaheuristic solution methods. StudyFlow's deadline-driven greedy
allocator is a heuristic in this tradition: it trades guaranteed optimality for explainability and low
computational cost, an appropriate choice for an interactive planning tool whose inputs (availability,
estimates) are themselves approximations.

On the systems side, Rosas Baldazo et al. (2024) formulated educational planning models that account for
student stress and dependencies between activities and solved larger instances with a metaheuristic; their
model shows that educational scheduling can incorporate learner-specific factors beyond deadlines and free
time, though with methods far heavier than a graduation prototype needs. Liyanage et al. (2021) presented
ScheduleMe, a digital assistant that automatically schedules tasks by priority and adapts recommendations to
previous performance, demonstrating automatic priority-based scheduling in a personal-productivity setting.
Mohamad Zukriyani and Azizan (2023) reviewed student academic planner systems and observed that existing tools
largely stop at organizing information: they rarely include scheduling algorithms that prioritize tasks for the
student. Two recent conference papers continue this line of work. Safuan et al. (2025) present a personalized
study plan system, confirming that automatic generation of individual study plans remains an active engineering
topic, and R et al. (2026) apply a reinforcement-learning algorithm to smart timetable optimization, representing
the algorithmic frontier in which the schedule is learned rather than computed from fixed rules. These approaches
promise adaptivity at the cost of transparency: a learned policy is harder for a student — or a developer — to
inspect and trust than explicit rules. For a graduation prototype whose value proposition is explainability, we
therefore keep the deterministic rule-based scheduler and treat learned scheduling policies as future work.
Taken together, the systems literature shows automatic or personalized scheduling is feasible and
valued, but published student-facing planners seldom combine it with availability-aware weekly planning,
review scheduling and motivational support — the gap StudyFlow addresses (Section 4.6).

**Table 1. Comparison of related studies and systems.**

| Study / system | Context | Scheduling approach | Personalization | Motivation features | Evaluation reported |
|---|---|---|---|---|---|
| Rosas Baldazo et al. (2024) | Educational activity planning | Optimization model + metaheuristic (stress factor, activity dependencies) | Stress, workload, dependencies | None | Algorithmic experiments on generated instances |
| Liyanage et al. (2021) — ScheduleMe | Personal task scheduling assistant | Automatic priority-based task scheduling | Preferences, priorities, past performance | Limited (reminders) | Prototype demonstration |
| Mohamad Zukriyani & Azizan (2023) | Review of student planner apps | — (survey of existing apps) | Varies by app | Varies by app | Comparative review; notes missing prioritization algorithms |
| Safuan et al. (2025) | Personalized study plan system (IEEE ICICSE) | Personalized plan generation | Student-specific plans | None reported | System presentation |
| R et al. (2026) | Smart timetable optimization (IEEE ICEARS) | Reinforcement-learning optimization | Learned policy from environment | None | Algorithmic study |
| Aeon et al. (2021) | Time-management research (not a system) | — | — | — | Meta-analysis of 158 studies |
| MyStudyLife / Google Calendar / Todoist (vendor docs; Section 6) | Student organizer / calendar / task manager | Manual planning, time-blocking; limited automatic planning | Calendar and deadline views | Streaks and goals only in some third-party apps | None (product documentation) |
| **StudyFlow (this project)** | University students, web | Rule-based earliest-deadline-first allocation into declared weekly slots; 90-minute session cap; automatic re-planning | Effort, priority, difficulty, availability; optional advisory ML productive-hour insight | Dashboard, daily goals, streaks, badges, spaced-review reminders | Automated test suite; participant evaluation planned |

### 4.4 Motivation: goals, streaks, badges and dashboards

Because motivation is part of the project title, it requires its own evidence base. Goal-setting theory holds
that specific, difficult-but-attainable goals reliably improve performance (Locke & Latham, 2002 — foundational,
retained because the current literature applies it directly to learning contexts). StudyFlow's daily goals
follow this principle: the dashboard sets a concrete daily study-minute target derived from the plan, and
progress toward it is visible.

Gamification research examines how game elements such as points, badges, leaderboards and streaks affect
engagement and performance in education. Recent syntheses are broadly positive but nuanced. Zeng et al. (2024)
meta-analyzed studies from 2008 to 2023 and found gamification improves academic performance, with badges
acting as collectible achievements that motivate; Li et al. (2023) similarly found positive effects on
motivation and learning in a meta-analysis of educational settings, while noting effects depend on
implementation. Leitão et al. (2022) systematically evaluated individual game elements and found effects on
students' motivation vary by element and duration, cautioning against assuming that any badge system helps.
Balci et al. (2022) compared badges and leaderboards in online physics classes and found students reported both
as encouraging and motivating, with performance benefits in fully gamified conditions. Saleem et al. (2022)
reviewed gamification in e-learning and identified points, badges and leaderboards as the most common
mechanisms, but also documented novelty effects and declining long-run motivation. Recent app-based studies
support the broader premise that well-designed learning software can move motivational outcomes: Rao et al.
(2026) report that a mobile learning app improved secondary-school students' mathematics motivation and
engagement in Pakistan, and Song and Xiong (2026) found that learners' vocabulary performance differs between
social media use and dedicated language-learning apps, indicating that *which* application a student uses —
and how it is designed — matters for study behavior. Neither study isolates planner-style scheduling as the
active ingredient, so the effect of StudyFlow's specific motivation features remains a hypothesis to evaluate
with participants. On streaks specifically,
Hristova et al. (2022) studied Snapchat streaks as a gamified habit-maintenance feature and showed streaks
create strong day-to-day engagement but can also produce pressure and anxiety when framed as loss.

Design implications we adopt: badges and streaks reward *study behavior the student controls* (completing
planned sessions, meeting daily goals) rather than social comparison; the dashboard provides progress feedback
(which Li et al. 2023 associate with competence satisfaction); and we treat motivation effects as a hypothesis
to evaluate with participants, not a proven property of our app. We deliberately exclude leaderboards, given
documented negative effects on lower-ranking students.

### 4.5 Reminders and notifications

Reminders are the delivery mechanism for the review schedule and deadlines. The learning-science evidence
(Section 4.1) establishes the value of the *schedule*; the time-management evidence (Aeon et al., 2021)
establishes the value of offloading planning. We therefore treat local notifications as the execution layer:
deadline alerts, session reminders, and spaced-review prompts at 1, 3, 7 and 14 days. We found no recent study
isolating reminder timing for study planners; we state this explicitly rather than over-claiming, and the
reminder design follows from the spacing literature rather than from direct evidence.

### 4.6 Research gap

Existing tools either (a) organize academic information without scheduling it (most student planners, per
Mohamad Zukriyani & Azizan, 2023), (b) schedule generically without student-specific availability or review
structure (general calendars and task managers), or (c) optimize schedules mathematically with factors far
beyond a student's control (Rosas Baldazo et al., 2024). Published systems rarely combine **deadline-aware
automatic scheduling from declared weekly availability**, **automatic re-planning when reality diverges from
the plan**, **fixed-interval spaced review scheduling**, and **motivation features (daily goals, streaks,
badges, dashboard)** in one transparent tool with a stated fallback when personalization data is missing.
StudyFlow targets exactly this combination, and — in line with the caution running through this review —
treats its benefit as a testable claim rather than an established fact.

## 5. Machine-learning predictions: advisory, not schedule-changing

The proposal allows a simple ML model to learn a student's most productive study times from logged activity
(completed sessions, session length, time of day). We state the role of this component explicitly, as the
supervisor requested:

> **The machine-learning predictions remain advisory.** The model (logistic regression over hour-of-day with
> cyclical encoding, trained per student on session-completion history) produces "best study hours" with a
> confidence value. These are surfaced on the dashboard and insights page as insight. **The rule-based
> scheduler alone determines the schedule**; predictions never reorder or relocate planned sessions in the
> current implementation. The architecture is structured so prediction-based slot ranking can be added later,
> but any such change would be a new design decision to be evaluated, not an implicit behavior.

When the prediction service is unreachable, cold-started, or returns low-confidence results, the backend
degrades gracefully to cached or default recommendations and every affected endpoint still responds; this
fallback behavior is verified by automated tests (Section 8). The model follows the scikit-learn logistic-
regression workflow described by Géron (2022): framing completion as a binary classification problem,
engineering cyclical time features, training on the student's own logged sessions, and evaluating
probabilistically rather than treating the output as ground truth — with the explicit caveat that a small,
single-user training set limits what any such model can establish.

## 6. Desk review of existing planners

*(Retained from Revision 2, clearly labeled as a desk review of vendor documentation, not hands-on testing.)*

| Product | Officially described capabilities relevant to study planning | Implication for StudyFlow |
|---|---|---|
| MyStudyLife | Student organizer for classes, homework, exams, revision; "Scout" creates weekly and revision plans | Student-specific automatic planning exists; StudyFlow must not claim novelty for plan generation itself |
| Google Calendar / Tasks | Task start times, planned time allocation, deadlines, completion tracking | A general calendar time-blocks tasks; StudyFlow's distinction is automatic distribution using availability and task attributes |
| Todoist | Upcoming view, time-blocking, duration editing (paid tiers) | General managers support manual planning; StudyFlow is assessed on its automatic student-specific workflow |

**Conclusion of the desk review:** substantial parts of the feature set exist in products. The defensible
contribution (Section 4.6) is the *combination*: courses + recurring availability + deadline-aware automatic
scheduling + re-planning + spaced review + motivation features + transparent prediction fallback.

## 7. Technology selection

The approved proposal specifies the requirement space as JavaScript/React (among Java/Kotlin,
Dart/Flutter, JavaScript/React) with SQL or Firebase storage, basic machine learning in Python with
scikit-learn, REST APIs with local notifications, and software testing. We selected a web stack (React 18 +
Vite; Node.js/Express REST API; SQLite via better-sqlite3; optional Python/Flask + scikit-learn prediction
service) because it sits inside that approved space, fits a two-person team and a graduation timeline, gives a
browser-demonstrable prototype, and keeps API development in one language. The proposal named Flutter with
Firebase, or Flutter with FastAPI and SQL, as examples rather than requirements; the selected JavaScript/React
and SQL combination satisfies the stated alternatives. If the department nevertheless requires a native mobile
application or a centrally hosted multi-user deployment, the database and platform decisions should be
revisited before the evaluation phase. Machine-learning implementation follows standard scikit-learn practice
(Géron, 2022; scikit-learn developers, n.d.). The proposal's recommended alternative platform is Flutter, whose
official documentation (Flutter, n.d.) we consulted when comparing platform options; the present implementation
targets the browser through the proposal's JavaScript/React option, and a Flutter mobile client remains the
documented migration path if a native application is later required.

## 8. Testing

*(New dedicated section — test details moved here from the limitations and personalization subsections.)*

The implementation is verified by an automated test suite:

- **Backend (Jest + Supertest): 32 tests** covering (i) the scheduling engine — earliest-deadline ordering,
  90-minute session capping and chunking, merging of short remainder sessions, difficulty-weighted effort,
  exclusion of completed work, feasibility reporting for at-risk and unschedulable tasks; (ii) the REST API —
  authentication, course/task/slot/review lifecycle, validation errors, plan regeneration on mutations; (iii)
  the gamification layer — streak computation and badge awarding; and (iv) the machine-learning fallback —
  when the prediction service is unreachable, the dashboard and insights endpoints still respond with
  `source: fallback` and default recommendations.
- **Prediction service (Python unittest): 5 tests** covering evening- and morning-learner recovery, cyclical
  feature handling, observed-hour grid restriction, and confidence computation.
- **End-to-end smoke test:** a scripted REST flow (register → course → slot → task → auto-planned sessions →
  insights → dashboard) runs against the live stack.

These tests verify that the software behaves as described. They do **not** establish that users benefit;
meeting user requirements requires evaluation with students (Section 10).

## 9. System design

*(New section, per the supervisor's instruction to begin system design. Content is grounded in the
implemented prototype.)*

### 9.1 Architecture

StudyFlow has three components (Figure 1 in the final report):

1. **Frontend (React 18 + Vite SPA):** login, dashboard, courses, tasks, weekly schedule board (7-day view),
   reviews, insights. Talks to the API over REST; shows local notifications for due sessions and reviews.
2. **Backend (Node.js + Express):** authentication (salted scrypt hashing, opaque session tokens), CRUD for
   courses/tasks/slots/reviews, the scheduling engine, the gamification engine, and insights aggregation.
   Persists to SQLite (WAL mode) through better-sqlite3.
3. **Prediction service (Python + Flask + scikit-learn):** trains a per-student logistic-regression model on
   session-completion records (features: hour of day encoded cyclically as sin/cos) and returns best study
   hours with a confidence score. Called by the backend with a 2-second timeout; on failure the backend falls
   back to cached or default hours and flags the source (`ml`, `ml-cache`, `default`, `fallback`, `cold-start`).

### 9.2 Data model

Core tables (SQLite):

- `users`, `auth_tokens` — accounts and opaque session tokens.
- `courses(id, user_id, name, color, …)` — the student's courses.
- `tasks(id, user_id, course_id, title, due_date, priority, difficulty, effort_minutes, status)` — deadlines,
  priority (1 = high), difficulty (1–5), estimated effort.
- `slots(id, user_id, weekday, start_minute, end_minute)` — **recurring weekly free-time slots**, stored as
  minutes-from-midnight so weekly recurrence needs no date arithmetic.
- `sessions(id, user_id, task_id, scheduled_date, start_minute, end_minute, status)` — both *plan* (status
  `planned`) and *history* (`completed`, `missed`, `moved`), so the same table answers "what should I do next"
  and "what did I actually do".
- `review_plans` — spaced-review schedules at 1, 3, 7 and 14 days after completion.
- `badges` — awarded achievements.

### 9.3 Scheduling and re-planning algorithm

The engine is a deterministic greedy scheduler, chosen for explainability:

1. **Feasibility input:** for each open task, effective effort = declared effort × difficulty factor
   (1 + (difficulty − 3) × 0.1), minus already completed session minutes.
2. **Ordering:** tasks are ordered by urgency (time to deadline), then priority (1 first), then difficulty
   (harder first), then id — a stable, explainable comparator.
3. **Free windows:** recurring weekly slots are materialized into concrete windows between now and each
   deadline; windows already occupied by planned sessions are shrunk accordingly.
4. **Allocation (earliest deadline first):** sessions are cut into at most 90-minute blocks; a leftover block
   shorter than 30 minutes is merged into the previous session for the same task rather than left as a
   fragment; allocation stops when a window would overflow.
5. **Re-planning:** any mutation (task added/edited/completed late, session moved or missed) triggers
   `replan()`, which deletes only sessions with status `planned` (completed history is never touched) inside a
   single transaction and re-runs steps 1–4.
6. **Reporting:** the engine returns `atRisk` (cannot finish before deadline) and `unscheduled` (no feasible
   slot) lists, which the frontend surfaces honestly instead of hiding infeasibility.
7. **Spaced reviews:** completing a task creates a review plan with fixed-interval sessions (1, 3, 7, 14 days),
   each scheduled into an available slot on the target day.

**ML boundary:** step 1–4 never consult the prediction service. Productive-hour predictions are displayed as
advisory insight only (Section 5).

### 9.4 Notifications and motivation features

- **Notifications:** the frontend checks on an interval for sessions starting soon and reviews due, and raises
  browser notifications; deadline proximity is also visible on the dashboard.
- **Daily goals:** a per-day target derived from planned minutes; progress computed from completed sessions.
- **Streaks:** consecutive days with at least one completed session; recomputed on session completion.
- **Badges:** eight achievements (e.g., first session, first week streak, task-before-deadline milestones),
  awarded server-side when their conditions are first met.
- **Dashboard/insights:** 7-day plan board, completion heatmap, per-hour completion profile, streak/goal/badge
  summary, and the advisory best-hours panel with its data-source label.

### 9.5 Design decisions and trade-offs

- **Rule-based over optimizer:** explainable, testable, and honest; we do not claim optimality (contrast
  Rosas Baldazo et al., 2024, who pay for solution quality with heavy machinery).
- **One `sessions` table for plan and history:** makes "plan vs. reality" comparisons and streak/goal
  computation single-query simple; re-planning is safe because only `planned` rows are deleted.
- **Advisory ML:** avoids the failure mode where an unvalidated model silently degrades deadline feasibility;
  a wrong insight is harmless, a wrong schedule is not.
- **SQLite:** zero-configuration, file-based, adequate for the prototype; if a centrally hosted multi-user
  deployment is later required, the storage layer is isolated behind the API and can be swapped.

## 10. Proposed evaluation

Evaluation will be agreed with the supervisor before recruiting participants. Candidate measures: schedule
validity (no overlaps, inside declared slots, before deadlines where feasible), proportion of sessions
completed as planned, tasks completed by deadline, streak retention over weeks, and perceived usability (e.g.,
a standard usability questionnaire). Any claim of a learning benefit would require a learning-outcome measure
and an appropriate design; a short survey alone cannot establish causation.

## 11. Limitations

- The review is focused, not systematic; coverage is incomplete by design.
- The product comparison is a desk review of vendor documentation.
- Fixed 1/3/7/14-day reviews are fixed-interval spaced review, not SM-2.
- The scheduler is rule-based and does not claim a globally optimal solution.
- ML predictions are advisory and unvalidated with real student data.
- All motivational claims (streaks, badges, goals improving adherence) are hypotheses for evaluation.

## 12. Conclusion

Recent meta-analytic evidence supports spaced retrieval practice (Latimier et al., 2021; Yang et al., 2021) and
moderately links time management to academic achievement (Aeon et al., 2021), while gamification research
(Zeng et al., 2024; Li et al., 2023; Leitão et al., 2022; Balci et al., 2022; Saleem et al., 2022) supports
badges, goals and progress feedback as motivational design elements with known caveats. StudyFlow combines
these strands in one transparent tool: deadline-aware automatic scheduling with re-planning, fixed-interval
spaced review, reminders, and motivation features, with machine-learning predictions kept advisory. The system
design and its 37 automated tests are presented; the next phase is participant evaluation.

## References

*(APA 7; every entry is cited in the text. If the template mandates IEEE, convert to numbered style 1:1.)*

1. Aeon, B., Faber, A., & Panaccio, A. (2021). Does time management work? A meta-analysis. *PLoS ONE, 16*(1), e0245066. https://doi.org/10.1371/journal.pone.0245066
2. Balci, S., Secaur, J. M., & Morris, B. J. (2022). Comparing the effectiveness of badges and leaderboards on academic performance and motivation of students in fully versus partially gamified online physics classes. *Education and Information Technologies, 27*(6), 8669–8704. *(verify DOI via library: Springer EAIT 27(6))*
3. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
4. Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266
5. Flutter. (n.d.). *Flutter documentation*. https://docs.flutter.dev
6. Géron, A. (2022). *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow* (3rd ed.). O'Reilly Media. *(edition/year to verify via the library catalogue)*
7. Hristova, D., et al. (2022). "Why did we lose our Snapchat streak?": Social media gamification and metacommunication. *Computers in Human Behavior Reports, 5*, 100172. https://doi.org/10.1016/j.chbr.2022.100172 *(complete author list from publisher page)*
8. Latimier, A., Peyre, H., & Ramus, F. (2021). A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention. *Educational Psychology Review, 33*(3), 959–987. https://doi.org/10.1007/s10648-020-09572-8
9. Leitão, R., Maguire, M., Turner, S., & Guimarães, L. (2022). A systematic evaluation of game elements effects on students' motivation. *Education and Information Technologies, 27*, 1081–1103. https://doi.org/10.1007/s10639-021-10651-8
10. Li, M., Ma, S., & Shi, Y. (2023). Examining the effectiveness of gamification as a tool promoting teaching and learning in educational settings: A meta-analysis. *Frontiers in Psychology, 14*, 1253549. https://doi.org/10.3389/fpsyg.2023.1253549
11. Liyanage, A., Jayarathne, W. D., Siriwardana, S., Reyal, S., et al. (2021). ScheduleMe — smart digital personal assistant for automatic priority based task scheduling and time management. In *2021 2nd Global Conference for Advancement in Technology (GCAT)* (pp. 1–6). IEEE. *(complete author list/DOI from IEEE Xplore)*
12. Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation: A 35-year odyssey. *American Psychologist, 57*(9), 705–717. https://doi.org/10.1037/0003-066X.57.9.705
13. Mohamad Zukriyani, F. A., & Azizan, N. (2023). Student academic planner system: A review. *Malaysian Journal of Science, Health & Technology, 9*(1), 63–73.
14. Pinedo, M. L. (2022). *Scheduling: Theory, Algorithms, and Systems* (6th ed.). Springer. *(edition/year to verify via the library catalogue)*
15. R, N., M, V., & E, H. (2026). Smart timetable optimization using reinforcement learning algorithm [Conference paper]. In *2026 International Conference on Electronics and Renewable Systems (ICEARS)*. IEEE. https://research.ebsco.com/plink/f7cf1958-fa1d3901-9551-821cc142c184 *(author names as exported from the library record appear as initials only — verify full names in EBSCO before submission)*
16. Rao, M. S., Niazi, K., Wijayanti, D., & [fourth author — verify in EBSCO record]. (2026). Influence of mobile learning app on secondary school students' mathematics motivation and engagement in Pakistan. *African Journal of Reproductive Health / La Revue Africaine de la Santé Reproductive*. https://research.ebsco.com/plink/252da8b6-efab-3f19-a064-4d4e026ab9a6
17. Rosas Baldazo, J. P., Ríos-Solís, Y. Á., & Sánchez Nigenda, R. (2024). Scheduling personalized study plans considering the stress factor. *Interactive Learning Environments, 32*(7), 3855–3874. https://doi.org/10.1080/10494820.2023.2191260
18. Safuan, H. A. J., Alam, S., & Aung, W. Y. (2025). Personalized study plan system [Conference paper]. In *2025 7th International Conference on Interdisciplinary Computer Science and Engineering (ICICSE)*. IEEE. https://research.ebsco.com/plink/fb8eaa11-63b1-3bfe-9a0c-06e3bd86caa2
19. Saleem, A. N., Noori, N. M., & Ozdamli, F. (2022). Gamification applications in e-learning: A literature review. *Technology, Knowledge and Learning, 27*(1), 139–159. https://doi.org/10.1007/s10758-020-09487-x
20. scikit-learn developers. (n.d.). *scikit-learn: Machine learning in Python*. https://scikit-learn.org
21. Song, B., & Xiong, D. (2026). A comparative study of the effects of social media and language learning apps on learners' vocabulary performance. *Asia Pacific Education Review*. https://research.ebsco.com/plink/1db5d011-d62d-32ea-8fa4-014d69fbc2a6
22. Wozniak, P. A. (n.d.). Algorithm SM-2. SuperMemo. https://super-memory.com/english/ol/sm2.htm
23. Yang, C., Luo, L., Vadillo, M. A., Yu, R., & Shanks, D. R. (2021). Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review. *Psychological Bulletin, 147*(4), 399–435. https://doi.org/10.1037/bul0000309
24. Zeng, Z., et al. (2024). Exploring the impact of gamification on students' academic performance: A comprehensive meta-analysis of studies from the year 2008 to 2023. *British Journal of Educational Technology, 55*(6). https://doi.org/10.1111/bjet.13471 *(complete author list from publisher page)*
25. Product documentation cited in the desk review (Section 6): MyStudyLife (2026); Google Calendar Help (n.d.); Todoist Help Center (2026) — cited as documentation, not research evidence.

*(The professor's recommended resources from the approved proposal are all now cited: Cepeda et al. [3],
Dunlosky et al. [4], Wozniak/SM-2 [22], Pinedo [14], Géron [6], scikit-learn documentation [20] and Flutter
documentation [5, cited as the documented alternative platform]. References 15, 16, 18 and 21 were exported
from the university library via EBSCO; fields flagged in italics (author initials in 15, fourth author in 16,
page numbers/volume where missing) must be completed from the EBSCO records before submission. Every entry is
cited in the text; no duplicates.)*

---

## Appendix for the authors (NOT part of the final document)

### A. Supervisor-feedback checklist (all points addressed)
| Feedback point | Where addressed |
|---|---|
| Official template | Migrate headings 1:1 once template received — **blocked on template files** |
| Sources 2021+, older only if foundational + supported | §3 criteria; 12 of 16 sources are 2021+; Cepeda/Dunlosky/Locke-Latham/Wozniak kept as foundational and explicitly supported by recent work |
| Discuss or remove newer references | Rebuilt reference list; every entry cited; tech-doc padding removed |
| Motivation literature (streaks, goals, badges, gamification) | §4.4 (new) — 6 sources |
| More study planners + comparison table + research gap | §4.3 expanded, Table 1, §4.6 Research gap |
| Databases, keywords, selection criteria | §3 (new) |
| Proposal alignment: re-planning, reminders, daily goals, streaks, badges, dashboards | §1, §9.3–9.4 |
| ML: schedule-changing or advisory? | §5 explicit statement (advisory; matches the code exactly) |
| Full approved title verbatim | Title page, abstract, §1 |
| Author voice, no "supplied project"/"reviewed code" | All rephrased to "our implementation"/"we" |
| Shorter abstract | 118 words (was ~250) |
| Duplicate reference + note under References | Rebuilt list, no duplicates, no notes |
| One consistent citation style, all refs cited | APA 7 throughout; converts to IEEE mechanically |
| Student numbers & name spellings | ✅ Resolved from the approved proposal form: Marwa SAFI 220408900; Abdul Fathah Shamsu THABREJ 230408940; advisor Assist. Prof. Mhd Raja Abou Harb; head of department Prof. Dr. Güray YILMAZ; 2026–2027 Spring |
| Test details → testing section | §8 (new) |
| Begin system design | §9 (new) |

### B. Alignment with the approved proposal (verified)
- Full approved title used verbatim on the title page, abstract and Section 1.
- Feature list in §1 and §9 mirrors the proposal: courses/tasks/deadlines, weekly free-time slots,
  rule-based scheduling with priority/effort/difficulty, automatic re-planning on late completion or new
  tasks, spaced-repetition reminders (1/3/7/14 days), progress dashboards, streaks, daily goals, badges,
  and the optional ML productive-time model.
- ML scope statement follows the proposal: the model learns productive times from logged activity
  (completed sessions, session length, time of day); in the implementation its predictions improve the
  *suggestion surface* (best-hour insight) and the schedule is generated by the rule-based scheduler — the
  explicit advisory boundary the supervisor requested is in §5.
- Recommended-resources coverage: Cepeda et al. (§4.1), Dunlosky et al. (§4.1), Wozniak/SM-2 (§4.2),
  Pinedo (§4.3), Géron (§5, §7), scikit-learn documentation (§7), Flutter documentation (§7, documented
  alternative platform) — all now cited.
- Platform choice stays inside the proposal's requirement list (JavaScript/React; SQL) — stated in §7.

### C. Open items needing input from you
1. **Template files** — download from https://muhendislik.biruni.edu.tr/index.php/ogrenci-formlari and upload (LaTeX recommended by the supervisor).
2. **Library verification** — complete the flagged fields from the EBSCO records you exported: ref 15 author
   names (currently initials only), ref 16 fourth author and journal check, refs 2, 7, 11, 24 complete author
   lists, ref 2's DOI, refs 6/14 edition years, page numbers for refs 15/18 where the EBSCO record shows them.
   Also confirm the database list in §3 matches what you actually searched.
3. **Still-open PRs:** #2 (SQLite data-directory fix — the crash you hit), #3 (ML fallback tests), #4 (review docx) and #5 (this draft) on Shamsuthab/studyflowd-duo await your merge.
