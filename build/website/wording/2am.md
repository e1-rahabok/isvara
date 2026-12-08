# The 2am game

Address: `/2am`. This file holds the words of the 2am game: the ten incidents, and the words of the start screen, the play screen, the debrief and the shift report. An incident is named by its number: its ticket, its counters, its choices, its terminal log and its debrief. Change the text under a heading. Keep each heading.

- In a terminal log, a line that starts with `V:` is the verdict. A line that starts with `C:` lists the cited chapters, separated by `|`. A line that starts with `>` is a step of the search.
- A debrief has a heading entry and a body. The body is short Markdown: paragraphs, `**bold**` for the emphasis, and a list at the end for the cited chapters.
- A cited chapter must keep its name: each name opens one section of the Book.

## browser-title
<!-- Shown: the title of the browser tab and of the share link -->
The 2am incident game

## browser-description
<!-- Shown: the description that search results and shared links show -->
Three private-cloud incidents. Find each cause in as few reads as you can, then post your shift score to tonight’s board.

## card-alt
<!-- Shown: the description of the share card image, for screen readers -->
The 2am incident game: a game by Isvara

## card-top
<!-- Shown: the top line of the share card -->
2AM · A GAME BY ISVARA

## card-live
<!-- Shown: the live chip of the share card -->
PAGER LIVE

## card-shift
<!-- Shown: the shift line of the share card -->
NIGHT SHIFT // 02:07

## card-headline
<!-- Shown: the headline of the share card -->
Your phone is buzzing.

## card-body
<!-- Shown: the body text of the share card -->
Three incidents, a pager and a counter board. Find each cause in as few reads as you can, then post your shift to tonight’s board.

## card-ticker
<!-- Shown: the ticker line at the foot of the share card -->
INC-40817 · VDI-FIN crawling · P2 /// INC-40611 · payroll at 06:00 · P2 ///

## card-address
<!-- Shown: the address at the foot of the share card -->
isvara.io/2am

## toast-copied
<!-- Shown: the short message after Copy result or Copy -->
Copied

## toast-on-shift
<!-- Shown: the short message when the game gives you a handle -->
on shift as {name}

## nudge-hint
<!-- Shown: the hint after Ask for a nudge -->
Hint: {hint}

## unit-read
<!-- Shown: the word for one read, in the result and the report -->
read

## unit-reads
<!-- Shown: the word for several reads, in the result and the report -->
reads

## result-wrong-culprit
<!-- Shown: the result title when the culprit is wrong -->
Wrong culprit.

## result-wrong-culprit-sub
<!-- Shown: the line under the result title when the culprit is wrong -->
You named {named}. The debrief shows the {par}-read line that settles tonight.

## result-wrong-action
<!-- Shown: the result title when the culprit is right and the action is wrong -->
Right culprit, wrong medicine.

## result-wrong-action-sub
<!-- Shown: the line under that result title -->
The diagnosis held. The action treated a symptom, and the cause was cheaper to fix.

## result-solved-quiet
<!-- Shown: the result title when the incident is solved near par -->
Solved in {reads}. The quiet kind of good.

## result-solved
<!-- Shown: the result title when the incident is solved with some extra reads -->
Solved in {reads}.

## result-solved-late
<!-- Shown: the result title when the incident is solved with many extra reads -->
Solved, eventually.

## result-solved-quiet-sub
<!-- Shown: the line under the result title when solved near par -->
You read the queue, found the cause, and spent nothing you didn’t need.

## result-solved-sub
<!-- Shown: the line under the result title when solved with extra reads -->
The diagnosis was right. The extra reads were the tax for trusting the wallboard first.

## share-solved
<!-- Shown: the text that Copy result puts on the clipboard, for a solved incident -->
2am #{no} · solved in {reads} · clock {clock}

## share-unsolved
<!-- Shown: the text that Copy result puts on the clipboard, for an unsolved incident -->
2am #{no} · unsolved · clock {clock}

## grade-architect
<!-- Shown: the grade of a shift: three solved, near par, two hard incidents -->
Systems Architect

## grade-architect-line
<!-- Shown: the line under that grade -->
3 of 3 on a hard draw, near par. The bank has nothing harder to ask.

## grade-principal
<!-- Shown: the grade of a shift: three solved, near par -->
Principal operator

## grade-principal-line
<!-- Shown: the line under that grade -->
3 of 3 solved, near par. You measured first and spent nothing you did not need.

## grade-senior
<!-- Shown: the grade of a shift: three solved -->
Senior operator

## grade-senior-line
<!-- Shown: the line under that grade -->
3 of 3 solved. The extra reads were the only tax.

## grade-operator
<!-- Shown: the grade of a shift: two solved -->
Operator

## grade-operator-line
<!-- Shown: the line under that grade -->
2 of 3 solved. One ticket got past you; its debrief shows the two-read line.

## grade-junior
<!-- Shown: the grade of a shift: one solved -->
Junior operator

## grade-junior-line
<!-- Shown: the line under that grade -->
1 of 3 solved. Next shift, read the queue before the wallboard.

## grade-trainee
<!-- Shown: the grade of a shift: none solved -->
Trainee

## grade-trainee-line
<!-- Shown: the line under that grade -->
0 of 3 solved. Each debrief shows a two-read line; tomorrow costs nothing.

## badge-clean-sweep
<!-- Shown: a badge of the shift report -->
clean sweep

## badge-hard-board
<!-- Shown: a badge of the shift report -->
hard board

## badge-at-par
<!-- Shown: a badge of the shift report -->
at par

## badge-first-strike
<!-- Shown: a badge of the shift report -->
first strike

## badge-no-nudges
<!-- Shown: a badge of the shift report -->
no nudges

## badge-lean-shift
<!-- Shown: a badge of the shift report -->
lean shift

## report-all-solved
<!-- Shown: the closing line of the shift report when all three are solved -->
Three tickets, three causes, and nothing bought that the rack did not already hold. Hand the pager over and go back to bed.

## report-some-solved
<!-- Shown: the closing line of the shift report when some are unsolved -->
The night got some of you. The debriefs show the short lines; tomorrow’s shift is a fresh pager.

## share-shift
<!-- Shown: the text that Copy puts on the clipboard after the shift -->
2am · night shift {squares} · {total} reads · shift score {avg}

## sound-on
<!-- Shown: the sound button while the sound is on -->
♪ sound on

## sound-off
<!-- Shown: the sound button while the sound is off -->
♪ sound off

## queue-hard
<!-- Shown: the tag of a hard incident in tonight’s pager queue -->
hard

## queue-standard
<!-- Shown: the tag of a standard incident in tonight’s pager queue -->
standard

## tile-culprit
<!-- Shown: the tag on a read counter after the incident, for a culprit counter -->
culprit

## tile-support
<!-- Shown: the tag on a read counter after the incident, for a support counter -->
support

## tile-noise
<!-- Shown: the tag on a read counter after the incident, for a noise counter -->
noise

## diagnosis-hint-none
<!-- Shown: the hint next to Diagnosis before any counter is read -->
open at least one counter before you commit

## diagnosis-hint-one
<!-- Shown: the hint next to Diagnosis after one read -->
commit any time · cheap reads win, wrong answers do not

## diagnosis-hint-more
<!-- Shown: the hint next to Diagnosis after two or more reads -->
commit when you’re sure · every extra read costs a band

## next-incident
<!-- Shown: the button after an incident, when another follows -->
Next incident →

## shift-report-button
<!-- Shown: the button after the last incident -->
Shift report →

## replay-running
<!-- Shown: the status of the replay while it runs -->
replaying…

## replay-done
<!-- Shown: the status of the replay when it ends -->
done in {par} reads

## result-reads-clock
<!-- Shown: the count of reads and the clock under the result title -->
{reads} · clock {clock}

## band-green
<!-- Shown: the name of a score band, in the labels of the score dial -->
green

## band-yellow
<!-- Shown: the name of a score band, in the labels of the score dial -->
yellow

## band-orange
<!-- Shown: the name of a score band, in the labels of the score dial -->
orange

## band-red
<!-- Shown: the name of a score band, in the labels of the score dial -->
red

## band-label
<!-- Shown: the label under the score of an incident -->
{band} band

## result-par
<!-- Shown: the par line under the result -->
par {par} · {line}

## debrief-title
<!-- Shown: the title line of the debrief -->
Debrief · {chapter}

## board-posting
<!-- Shown: the note on the board while the score is posted -->
posting your shift…

## board-live
<!-- Shown: the note on the board when the score is posted -->
live · rank {rank} of {total} · better than {beaten}%

## board-offline
<!-- Shown: the note on the board when the board is offline -->
sample board · board offline tonight

## board-you
<!-- Shown: your own row on the sample board -->
{handle} (you)

## shift-score-label
<!-- Shown: the label under the score of the shift -->
shift score · {band} band

## shift-row-reads
<!-- Shown: the count of reads and the par of an incident in the shift report -->
{reads} · par {par}

## ui-2am
<!-- Shown: the game bar: “2am” -->
2am

## ui-a-game-by-isvara
<!-- Shown: the game bar: “a game by Isvara” -->
a game by Isvara

## ui-op
<!-- Shown: the game bar: “op” -->
op

## ui-incident
<!-- Shown: the game bar: “incident” -->
incident

## ui-reads
<!-- Shown: the game bar: “reads” -->
reads

## ui-pager-live
<!-- Shown: the game bar: “pager live” -->
pager live

## ui-ambient-sound
<!-- Shown: the game bar: “Ambient sound” -->
Ambient sound

## ui-incoming-night-shift
<!-- Shown: the start screen: “incoming · night shift” -->
incoming · night shift

## ui-your-phone-is-buzzing
<!-- Shown: the start screen: “Your phone is buzzing.” -->
Your phone is buzzing.

## ui-three-private-cloud-incidents-find
<!-- Shown: the start screen: “Three private-cloud incidents. Find each cause in as few …” -->
Three private-cloud incidents. Find each cause in as few reads as you can, then post your shift score to tonight’s board.

## ui-your-handle
<!-- Shown: the start screen: “your handle” -->
your handle

## ui-your-handle-2
<!-- Shown: the start screen: “Your handle” -->
Your handle

## ui-take-the-pager
<!-- Shown: the start screen: “Take the pager →” -->
Take the pager →

## ui-continue-as-guest
<!-- Shown: the start screen: “continue as guest” -->
continue as guest

## ui-tonight-s-pager-queue
<!-- Shown: the start screen: “Tonight’s pager queue” -->
Tonight’s pager queue

## ui-take-the-pager-and-start
<!-- Shown: the start screen: “Take the pager and start the shift” -->
Take the pager and start the shift

## ui-take-the-pager-2
<!-- Shown: the start screen: “take the pager” -->
take the pager

## ui-hard
<!-- Shown: the play screen: “hard” -->
hard

## ui-bridge-feed
<!-- Shown: the play screen: “// bridge feed” -->
// bridge feed

## ui-quiet
<!-- Shown: the play screen: “quiet” -->
quiet

## ui-stuck-a-hint-costs-two
<!-- Shown: the play screen: “Stuck? A hint costs two reads.” -->
Stuck? A hint costs two reads.

## ui-ask-for-a-nudge-2
<!-- Shown: the play screen: “Ask for a nudge · +2 reads” -->
Ask for a nudge · +2 reads

## ui-commit-when-you-re-sure
<!-- Shown: the play screen: “Commit when you’re sure.” -->
Commit when you’re sure.

## ui-counter-board
<!-- Shown: the play screen: “Counter board” -->
Counter board

## ui-tap-a-tile-or-press
<!-- Shown: the play screen: “tap a tile or press 1-8 · each read moves the clock 4 min…” -->
tap a tile or press 1-8 · each read moves the clock 4 minutes

## ui-4-min
<!-- Shown: the play screen: “+4 min” -->
+4 min

## ui-read
<!-- Shown: the play screen: “· read” -->
· read

## ui-diagnosis
<!-- Shown: the play screen: “Diagnosis” -->
Diagnosis

## ui-right-culprit-now-the-action
<!-- Shown: the play screen: “Right culprit. Now the action.” -->
Right culprit. Now the action.

## ui-the-action-follows-the-cause
<!-- Shown: the play screen: “the action follows the cause” -->
the action follows the cause

## ui-watch-a-replay
<!-- Shown: the play screen: “Watch a replay” -->
Watch a replay

## ui-debrief
<!-- Shown: the play screen: “Debrief” -->
Debrief

## ui-copy-result
<!-- Shown: the play screen: “Copy result” -->
Copy result

## ui-replay-same-board-same-counters
<!-- Shown: the play screen: “Replay · same board, same counters” -->
Replay · same board, same counters

## ui-shift-report
<!-- Shown: the shift report: “Shift report ·” -->
Shift report ·

## ui-tonight-s-board
<!-- Shown: the shift report: “Tonight’s board” -->
Tonight’s board

## ui-share-the-shift
<!-- Shown: the shift report: “Share the shift” -->
Share the shift

## ui-copy
<!-- Shown: the shift report: “Copy” -->
Copy

## ui-run-it-again
<!-- Shown: the shift report: “Run it again” -->
Run it again

## ui-back-to-isvara
<!-- Shown: the shift report: “Back to Isvara” -->
Back to Isvara

## incident-01-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 01 of the 2am game -->
The wallboard lied

## incident-01-em
<!-- Shown: the emphasised end of the incident headline in incident 01 of the 2am game -->
costs a read.

## incident-01-eyebrow
<!-- Shown: the small line above the headline in incident 01 of the 2am game -->
Incident 01 · HQ-PROD estate

## incident-01-h1
<!-- Shown: the headline in incident 01 of the 2am game -->
You're on call. Every counter you open costs a read.

## incident-01-lede
<!-- Shown: the line under the headline in incident 01 of the 2am game -->
Work out what is wrong, or whether anything is wrong at all, in as few reads as you can.

## incident-01-sev
<!-- Shown: the severity of the ticket in incident 01 of the 2am game -->
P2

## incident-01-code
<!-- Shown: the ticket number and its sender in incident 01 of the 2am game -->
INC-40817 · Service Desk

## incident-01-body
<!-- Shown: the ticket text in incident 01 of the 2am game -->
“VDI-FIN pool is crawling again. Finance users escalating, one has copied the CIO. Host dashboards all green on the wallboard. Please advise urgently.”

## incident-01-meta
<!-- Shown: the line of affected systems in incident 01 of the 2am game -->
affected: VDI-FIN (146 desktops) · cluster HQ-PROD-01

## incident-01-chip-1
<!-- Shown: chip 1 under the ticket in incident 01 of the 2am game -->
HQ-PROD-01 · 8 hosts

## incident-01-chip-2
<!-- Shown: chip 2 under the ticket in incident 01 of the 2am game -->
wallboard CPU 61%

## incident-01-chip-3
<!-- Shown: chip 3 under the ticket in incident 01 of the 2am game -->
HA: green

## incident-01-chip-4
<!-- Shown: chip 4 under the ticket in incident 01 of the 2am game -->
SLA: desktop launch < 30 s

## incident-01-counter-usage-label
<!-- Shown: the name of the counter usage in incident 01 of the 2am game -->
Host CPU usage

## incident-01-counter-usage-value
<!-- Shown: the reading of the counter usage in incident 01 of the 2am game -->
61% avg

## incident-01-counter-usage-note
<!-- Shown: the note on the counter usage in incident 01 of the 2am game -->
Work being done. Says nothing about work waiting.

## incident-01-counter-ready-label
<!-- Shown: the name of the counter ready in incident 01 of the 2am game -->
VM CPU Ready

## incident-01-counter-ready-value
<!-- Shown: the reading of the counter ready in incident 01 of the 2am game -->
6.8% peak

## incident-01-counter-ready-note
<!-- Shown: the note on the counter ready in incident 01 of the 2am game -->
Line is 2.5%. VDI-FIN is queueing for CPU.

## incident-01-counter-balloon-label
<!-- Shown: the name of the counter balloon in incident 01 of the 2am game -->
Memory ballooned

## incident-01-counter-balloon-value
<!-- Shown: the reading of the counter balloon in incident 01 of the 2am game -->
0 MB

## incident-01-counter-balloon-note
<!-- Shown: the note on the counter balloon in incident 01 of the 2am game -->
No memory pressure anywhere in the pool.

## incident-01-counter-disk-label
<!-- Shown: the name of the counter disk in incident 01 of the 2am game -->
Disk latency

## incident-01-counter-disk-value
<!-- Shown: the reading of the counter disk in incident 01 of the 2am game -->
4.1 ms

## incident-01-counter-disk-note
<!-- Shown: the note on the counter disk in incident 01 of the 2am game -->
Well under the 10 ms line.

## incident-01-counter-net-label
<!-- Shown: the name of the counter net in incident 01 of the 2am game -->
Dropped TX packets

## incident-01-counter-net-value
<!-- Shown: the reading of the counter net in incident 01 of the 2am game -->
0

## incident-01-counter-net-note
<!-- Shown: the note on the counter net in incident 01 of the 2am game -->
The network is not your problem tonight.

## incident-01-counter-maint-label
<!-- Shown: the name of the counter maint in incident 01 of the 2am game -->
Maintenance events

## incident-01-counter-maint-value
<!-- Shown: the reading of the counter maint in incident 01 of the 2am game -->
ESX-07 · 01:40

## incident-01-counter-maint-note
<!-- Shown: the note on the counter maint in incident 01 of the 2am game -->
One host out for firmware. Seven are carrying eight hosts' work.

## incident-01-counter-drs-label
<!-- Shown: the name of the counter drs in incident 01 of the 2am game -->
DRS migrations

## incident-01-counter-drs-value
<!-- Shown: the reading of the counter drs in incident 01 of the 2am game -->
14 since 01:40

## incident-01-counter-drs-note
<!-- Shown: the note on the counter drs in incident 01 of the 2am game -->
The evacuation. The pool landed hard on the survivors.

## incident-01-counter-snap-label
<!-- Shown: the name of the counter snap in incident 01 of the 2am game -->
Snapshot age

## incident-01-counter-snap-value
<!-- Shown: the reading of the counter snap in incident 01 of the 2am game -->
oldest 2 d

## incident-01-counter-snap-note
<!-- Shown: the note on the counter snap in incident 01 of the 2am game -->
Worth a ticket on Monday. Not at 2am.

## incident-01-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 01 of the 2am game -->
CPU contention

## incident-01-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 01 of the 2am game -->
the pool is queueing for the scheduler

## incident-01-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 01 of the 2am game -->
Memory pressure

## incident-01-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 01 of the 2am game -->
ballooning or swap is stealing pages

## incident-01-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 01 of the 2am game -->
Storage latency

## incident-01-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 01 of the 2am game -->
the array is slow under the pool

## incident-01-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 01 of the 2am game -->
Nothing is wrong

## incident-01-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 01 of the 2am game -->
defined-good is met; push back on the ticket

## incident-01-action-1-title
<!-- Shown: the title of action option 1 in incident 01 of the 2am game -->
Return ESX-07, let DRS rebalance

## incident-01-action-1-detail
<!-- Shown: the line under action option 1 in incident 01 of the 2am game -->
clear the breach with the capacity you already own

## incident-01-action-2-title
<!-- Shown: the title of action option 2 in incident 01 of the 2am game -->
Raise a request for two more hosts

## incident-01-action-2-detail
<!-- Shown: the line under action option 2 in incident 01 of the 2am game -->
treat it as a capacity shortfall

## incident-01-action-3-title
<!-- Shown: the title of action option 3 in incident 01 of the 2am game -->
Reboot the VDI-FIN pool

## incident-01-action-3-detail
<!-- Shown: the line under action option 3 in incident 01 of the 2am game -->
classic, and it punishes the victims

## incident-01-action-4-title
<!-- Shown: the title of action option 4 in incident 01 of the 2am game -->
Close the ticket, SLA met

## incident-01-action-4-detail
<!-- Shown: the line under action option 4 in incident 01 of the 2am game -->
tell finance the dashboards are green

## incident-01-parline
<!-- Shown: the par line shown after the answer in incident 01 of the 2am game -->
VM CPU Ready, then the maintenance log.

## incident-01-hint
<!-- Shown: the hint in incident 01 of the 2am game -->
The wallboard measures work done. Find the counter that measures work waiting.

## incident-01-alert-1
<!-- Shown: bridge alert 1 in incident 01 of the 2am game -->
CIO has joined the incident bridge.

## incident-01-alert-2
<!-- Shown: bridge alert 2 in incident 01 of the 2am game -->
Service Desk re-raising to P1 in 15 minutes.

## incident-01-log-1
<!-- Shown: line 1 of the terminal log in incident 01 of the 2am game -->
> reading VM CPU Ready … 6.8% peak on VDI-FIN. Line is 2.5%. Breach.

## incident-01-log-2
<!-- Shown: line 2 of the terminal log in incident 01 of the 2am game -->
> reading maintenance events … ESX-07 out since 01:40. DRS packed the pool onto seven hosts.

## incident-01-log-4
<!-- Shown: line 4 of the terminal log in incident 01 of the 2am game -->
V:CPU contention, caused by the maintenance window, with plenty of capacity. Return ESX-07 and let DRS rebalance; the breach clears without a purchase order. 2 reads.

## incident-01-log-5
<!-- Shown: line 5 of the terminal log in incident 01 of the 2am game -->
C:cited · CPU Ready and contention|cited · Two realms: consumer and provider

## incident-01-debrief-heading
<!-- Shown: the heading of the debrief of incident 01 of the 2am game -->
What happened at 01:40

## incident-01-debrief
<!-- Shown: Long text. the debrief of incident 01 of the 2am game, after its heading -->
ESX-07 entered maintenance for a firmware window. DRS evacuated it and packed the VDI pool onto seven hosts. Host usage stayed moderate, which is why the wallboard stayed green, but the scheduler queue did not: **CPU Ready on VDI-FIN peaked at 6.8% against the 2.5% line.** The desktops were not short of capacity. They were waiting their turn for it.

**Why “the dashboards are green” was never evidence.** Usage counts work done. It does not count time spent queueing to do it.

**The action follows the cause.** Return ESX-07 and let DRS spread the pool; the breach clears without buying anything. Adding hosts treats a maintenance window as a capacity problem, and rebooting desktops punishes the victims.

- cited · CPU Ready and contention
- cited · Utilisation vs usage
- cited · Until you’ve defined good

## incident-02-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 02 of the 2am game -->
The array was innocent

## incident-02-em
<!-- Shown: the emphasised end of the incident headline in incident 02 of the 2am game -->
swears the array is fine.

## incident-02-eyebrow
<!-- Shown: the small line above the headline in incident 02 of the 2am game -->
Incident 02 · DS-PROD-03

## incident-02-h1
<!-- Shown: the headline in incident 02 of the 2am game -->
The bridge is open and the storage team swears the array is fine.

## incident-02-lede
<!-- Shown: the line under the headline in incident 02 of the 2am game -->
The complaint comes in waves. Something else tonight does too.

## incident-02-sev
<!-- Shown: the severity of the ticket in incident 02 of the 2am game -->
P2

## incident-02-code
<!-- Shown: the ticket number and its sender in incident 02 of the 2am game -->
INC-40819 · Ops Bridge

## incident-02-body
<!-- Shown: the ticket text in incident 02 of the 2am game -->
“ORDER-ENTRY timing out in waves since midnight, roughly every twenty minutes. Storage team swears the array shows no alerts. Bridge is open, need a direction.”

## incident-02-meta
<!-- Shown: the line of affected systems in incident 02 of the 2am game -->
affected: ORD-APP tier (12 VMs) · datastore DS-PROD-03

## incident-02-chip-1
<!-- Shown: chip 1 under the ticket in incident 02 of the 2am game -->
DS-PROD-03 · hybrid

## incident-02-chip-2
<!-- Shown: chip 2 under the ticket in incident 02 of the 2am game -->
array: no alerts

## incident-02-chip-3
<!-- Shown: chip 3 under the ticket in incident 02 of the 2am game -->
waves ~every 20 min

## incident-02-chip-4
<!-- Shown: chip 4 under the ticket in incident 02 of the 2am game -->
SLA: txn < 2 s

## incident-02-counter-ready2-label
<!-- Shown: the name of the counter ready2 in incident 02 of the 2am game -->
VM CPU Ready

## incident-02-counter-ready2-value
<!-- Shown: the reading of the counter ready2 in incident 02 of the 2am game -->
0.8%

## incident-02-counter-ready2-note
<!-- Shown: the note on the counter ready2 in incident 02 of the 2am game -->
Nobody is queueing for the scheduler tonight.

## incident-02-counter-usage2-label
<!-- Shown: the name of the counter usage2 in incident 02 of the 2am game -->
Host CPU usage

## incident-02-counter-usage2-value
<!-- Shown: the reading of the counter usage2 in incident 02 of the 2am game -->
44% avg

## incident-02-counter-usage2-note
<!-- Shown: the note on the counter usage2 in incident 02 of the 2am game -->
Not a CPU night.

## incident-02-counter-disk2-label
<!-- Shown: the name of the counter disk2 in incident 02 of the 2am game -->
Disk latency

## incident-02-counter-disk2-value
<!-- Shown: the reading of the counter disk2 in incident 02 of the 2am game -->
38 ms peak

## incident-02-counter-disk2-note
<!-- Shown: the note on the counter disk2 in incident 02 of the 2am game -->
Line is 10 ms. A sawtooth, every 20 minutes.

## incident-02-counter-qd2-label
<!-- Shown: the name of the counter qd2 in incident 02 of the 2am game -->
Datastore queue depth

## incident-02-counter-qd2-value
<!-- Shown: the reading of the counter qd2 in incident 02 of the 2am game -->
64

## incident-02-counter-qd2-note
<!-- Shown: the note on the counter qd2 in incident 02 of the 2am game -->
The queue behind the latency.

## incident-02-counter-balloon2-label
<!-- Shown: the name of the counter balloon2 in incident 02 of the 2am game -->
Memory ballooned

## incident-02-counter-balloon2-value
<!-- Shown: the reading of the counter balloon2 in incident 02 of the 2am game -->
0 MB

## incident-02-counter-balloon2-note
<!-- Shown: the note on the counter balloon2 in incident 02 of the 2am game -->
Memory is quiet.

## incident-02-counter-backup2-label
<!-- Shown: the name of the counter backup2 in incident 02 of the 2am game -->
Backup job log

## incident-02-counter-backup2-value
<!-- Shown: the reading of the counter backup2 in incident 02 of the 2am game -->
window → 00:00

## incident-02-counter-backup2-note
<!-- Shown: the note on the counter backup2 in incident 02 of the 2am game -->
Moved yesterday. It ran at 22:00 for years without a complaint.

## incident-02-counter-batch2-label
<!-- Shown: the name of the counter batch2 in incident 02 of the 2am game -->
Batch scheduler

## incident-02-counter-batch2-value
<!-- Shown: the reading of the counter batch2 in incident 02 of the 2am game -->
month-end running

## incident-02-counter-batch2-note
<!-- Shown: the note on the counter batch2 in incident 02 of the 2am game -->
The one week the datastore is already working nights.

## incident-02-counter-net2-label
<!-- Shown: the name of the counter net2 in incident 02 of the 2am game -->
Dropped TX packets

## incident-02-counter-net2-value
<!-- Shown: the reading of the counter net2 in incident 02 of the 2am game -->
0

## incident-02-counter-net2-note
<!-- Shown: the note on the counter net2 in incident 02 of the 2am game -->
The network is clean.

## incident-02-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 02 of the 2am game -->
Storage latency

## incident-02-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 02 of the 2am game -->
the datastore is slow under the tier

## incident-02-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 02 of the 2am game -->
CPU contention

## incident-02-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 02 of the 2am game -->
the tier is queueing for the scheduler

## incident-02-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 02 of the 2am game -->
Memory pressure

## incident-02-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 02 of the 2am game -->
ballooning is stealing pages

## incident-02-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 02 of the 2am game -->
Network loss

## incident-02-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 02 of the 2am game -->
packets are being dropped somewhere

## incident-02-action-1-title
<!-- Shown: the title of action option 1 in incident 02 of the 2am game -->
Move the backup window, clear month-end

## incident-02-action-1-detail
<!-- Shown: the line under action option 1 in incident 02 of the 2am game -->
a calendar fix for a calendar problem

## incident-02-action-2-title
<!-- Shown: the title of action option 2 in incident 02 of the 2am game -->
Storage vMotion the tier at 3am

## incident-02-action-2-detail
<!-- Shown: the line under action option 2 in incident 02 of the 2am game -->
heavy surgery for a scheduling clash

## incident-02-action-3-title
<!-- Shown: the title of action option 3 in incident 02 of the 2am game -->
Restart the app tier

## incident-02-action-3-detail
<!-- Shown: the line under action option 3 in incident 02 of the 2am game -->
the appearance of action

## incident-02-action-4-title
<!-- Shown: the title of action option 4 in incident 02 of the 2am game -->
Raise a case for an all-flash refresh

## incident-02-action-4-detail
<!-- Shown: the line under action option 4 in incident 02 of the 2am game -->
a purchase order for a cron entry

## incident-02-parline
<!-- Shown: the par line shown after the answer in incident 02 of the 2am game -->
Disk latency, then the backup log.

## incident-02-hint
<!-- Shown: the hint in incident 02 of the 2am game -->
The complaint has a rhythm. Find the counter with the same rhythm.

## incident-02-alert-1
<!-- Shown: bridge alert 1 in incident 02 of the 2am game -->
Bridge asks for an ETA.

## incident-02-alert-2
<!-- Shown: bridge alert 2 in incident 02 of the 2am game -->
Storage vendor has been conference-called in.

## incident-02-log-1
<!-- Shown: line 1 of the terminal log in incident 02 of the 2am game -->
> reading disk latency … 38 ms sawtooth, 20-minute period. Line is 10 ms. Breach.

## incident-02-log-2
<!-- Shown: line 2 of the terminal log in incident 02 of the 2am game -->
> reading backup job log … window moved to 00:00 yesterday, on top of month-end batch.

## incident-02-log-4
<!-- Shown: line 4 of the terminal log in incident 02 of the 2am game -->
V:Storage latency from a rescheduled backup colliding with month-end. Move the window; nothing is broken and nothing needs buying. 2 reads.

## incident-02-log-5
<!-- Shown: line 5 of the terminal log in incident 02 of the 2am game -->
C:cited · Disk latency and the 10 ms line|cited · Contention is the only proof

## incident-02-debrief-heading
<!-- Shown: the heading of the debrief of incident 02 of the 2am game -->
What happened at 00:00

## incident-02-debrief
<!-- Shown: Long text. the debrief of incident 02 of the 2am game, after its heading -->
Someone moved the backup window to midnight, onto the same hours as month-end batch. Every twenty minutes a job kicked off and **disk latency on DS-PROD-03 sawtoothed to 38 ms against the 10 ms line**, and ORDER-ENTRY timed out on cue. The array showed no alerts because the array was doing exactly what it was asked to. Too much, all at once.

**The rhythm was the clue.** A complaint that arrives in waves has a cause that runs on a schedule. One latency read plus one look at the job log settles it.

**The action follows the cause.** Put the window back and let month-end finish. Storage vMotion at 3am is heavy surgery for a calendar clash, and all-flash is a purchase order for a cron entry.

- cited · Disk latency and the 10 ms line
- cited · Reading the storage counters

## incident-03-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 03 of the 2am game -->
The polite no

## incident-03-em
<!-- Shown: the emphasised end of the incident headline in incident 03 of the 2am game -->
before breakfast.

## incident-03-eyebrow
<!-- Shown: the small line above the headline in incident 03 of the 2am game -->
Incident 03 · HQ-PROD-02

## incident-03-h1
<!-- Shown: the headline in incident 03 of the 2am game -->
The app team wants hosts ordered before breakfast.

## incident-03-lede
<!-- Shown: the line under the headline in incident 03 of the 2am game -->
Some nights the right answer is a green reading and a polite no. Is tonight one of them?

## incident-03-sev
<!-- Shown: the severity of the ticket in incident 03 of the 2am game -->
P3

## incident-03-code
<!-- Shown: the ticket number and its sender in incident 03 of the 2am game -->
INC-40822 · App Engineering

## incident-03-body
<!-- Shown: the ticket text in incident 03 of the 2am game -->
“New pricing service is slow on your platform. We need host upgrades confirmed before tomorrow's 09:00 go-live. Please confirm capacity order tonight.”

## incident-03-meta
<!-- Shown: the line of affected systems in incident 03 of the 2am game -->
affected: PRC-SVC (4 VMs) · cluster HQ-PROD-02

## incident-03-chip-1
<!-- Shown: chip 1 under the ticket in incident 03 of the 2am game -->
HQ-PROD-02 · 6 hosts

## incident-03-chip-2
<!-- Shown: chip 2 under the ticket in incident 03 of the 2am game -->
host CPU 38%

## incident-03-chip-3
<!-- Shown: chip 3 under the ticket in incident 03 of the 2am game -->
go-live 09:00

## incident-03-chip-4
<!-- Shown: chip 4 under the ticket in incident 03 of the 2am game -->
SLA: the four platform lines

## incident-03-counter-ready3-label
<!-- Shown: the name of the counter ready3 in incident 03 of the 2am game -->
VM CPU Ready

## incident-03-counter-ready3-value
<!-- Shown: the reading of the counter ready3 in incident 03 of the 2am game -->
0.6%

## incident-03-counter-ready3-note
<!-- Shown: the note on the counter ready3 in incident 03 of the 2am game -->
Green. Keep the reading for your reply; it will not find the cause.

## incident-03-counter-memlat3-label
<!-- Shown: the name of the counter memlat3 in incident 03 of the 2am game -->
Memory latency

## incident-03-counter-memlat3-value
<!-- Shown: the reading of the counter memlat3 in incident 03 of the 2am game -->
0.0%

## incident-03-counter-memlat3-note
<!-- Shown: the note on the counter memlat3 in incident 03 of the 2am game -->
Green. Another line for the reply.

## incident-03-counter-disk3-label
<!-- Shown: the name of the counter disk3 in incident 03 of the 2am game -->
Disk latency

## incident-03-counter-disk3-value
<!-- Shown: the reading of the counter disk3 in incident 03 of the 2am game -->
2.9 ms

## incident-03-counter-disk3-note
<!-- Shown: the note on the counter disk3 in incident 03 of the 2am game -->
Green. The platform is not the story.

## incident-03-counter-net3-label
<!-- Shown: the name of the counter net3 in incident 03 of the 2am game -->
Dropped TX packets

## incident-03-counter-net3-value
<!-- Shown: the reading of the counter net3 in incident 03 of the 2am game -->
0

## incident-03-counter-net3-note
<!-- Shown: the note on the counter net3 in incident 03 of the 2am game -->
Green. Four for four.

## incident-03-counter-guest3-label
<!-- Shown: the name of the counter guest3 in incident 03 of the 2am game -->
Guest CPU, inside VM

## incident-03-counter-guest3-value
<!-- Shown: the reading of the counter guest3 in incident 03 of the 2am game -->
100% flat

## incident-03-counter-guest3-note
<!-- Shown: the note on the counter guest3 in incident 03 of the 2am game -->
Pegged inside the guest. The platform underneath it is idle.

## incident-03-counter-chg3-label
<!-- Shown: the name of the counter chg3 in incident 03 of the 2am game -->
Change log

## incident-03-counter-chg3-value
<!-- Shown: the reading of the counter chg3 in incident 03 of the 2am game -->
deployed · 2 vCPU

## incident-03-counter-chg3-note
<!-- Shown: the note on the counter chg3 in incident 03 of the 2am game -->
Sized in a meeting, not from a measurement.

## incident-03-counter-host3-label
<!-- Shown: the name of the counter host3 in incident 03 of the 2am game -->
Host CPU usage

## incident-03-counter-host3-value
<!-- Shown: the reading of the counter host3 in incident 03 of the 2am game -->
38% avg

## incident-03-counter-host3-note
<!-- Shown: the note on the counter host3 in incident 03 of the 2am game -->
Plenty of room. That is not what they asked, though.

## incident-03-counter-vmo3-label
<!-- Shown: the name of the counter vmo3 in incident 03 of the 2am game -->
vMotion history

## incident-03-counter-vmo3-value
<!-- Shown: the reading of the counter vmo3 in incident 03 of the 2am game -->
0 tonight

## incident-03-counter-vmo3-note
<!-- Shown: the note on the counter vmo3 in incident 03 of the 2am game -->
Nothing has moved. Nothing needed to.

## incident-03-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 03 of the 2am game -->
Platform green; problem is inside the guest

## incident-03-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 03 of the 2am game -->
the service is saturating its own VM

## incident-03-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 03 of the 2am game -->
CPU contention

## incident-03-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 03 of the 2am game -->
the service is queueing for the scheduler

## incident-03-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 03 of the 2am game -->
Storage latency

## incident-03-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 03 of the 2am game -->
the datastore is slow underneath

## incident-03-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 03 of the 2am game -->
The estate is undersized

## incident-03-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 03 of the 2am game -->
they are right; order the hosts

## incident-03-action-1-title
<!-- Shown: the title of action option 1 in incident 03 of the 2am game -->
Send the four readings, recommend right-sizing vCPU

## incident-03-action-1-detail
<!-- Shown: the line under action option 1 in incident 03 of the 2am game -->
push back with numbers, offer the fix

## incident-03-action-2-title
<!-- Shown: the title of action option 2 in incident 03 of the 2am game -->
Order two hosts before go-live

## incident-03-action-2-detail
<!-- Shown: the line under action option 2 in incident 03 of the 2am game -->
buy your way out of an argument

## incident-03-action-3-title
<!-- Shown: the title of action option 3 in incident 03 of the 2am game -->
Live-migrate PRC-SVC to HQ-PROD-01

## incident-03-action-3-detail
<!-- Shown: the line under action option 3 in incident 03 of the 2am game -->
move a guest-level problem somewhere new

## incident-03-action-4-title
<!-- Shown: the title of action option 4 in incident 03 of the 2am game -->
Escalate to the array vendor

## incident-03-action-4-detail
<!-- Shown: the line under action option 4 in incident 03 of the 2am game -->
volunteer someone else

## incident-03-parline
<!-- Shown: the par line shown after the answer in incident 03 of the 2am game -->
Guest CPU, then the change log.

## incident-03-hint
<!-- Shown: the hint in incident 03 of the 2am game -->
Before you defend the platform, get one number from inside the guest.

## incident-03-alert-1
<!-- Shown: bridge alert 1 in incident 03 of the 2am game -->
App lead asks if the hosts are ordered yet.

## incident-03-alert-2
<!-- Shown: bridge alert 2 in incident 03 of the 2am game -->
Go/no-go call moved forward to 07:00.

## incident-03-log-1
<!-- Shown: line 1 of the terminal log in incident 03 of the 2am game -->
> reading guest CPU … 100% flat on 2 vCPU. The service is saturating its own VM.

## incident-03-log-2
<!-- Shown: line 2 of the terminal log in incident 03 of the 2am game -->
> reading platform SLIs … four lines, four greens. The platform is meeting defined-good.

## incident-03-log-4
<!-- Shown: line 4 of the terminal log in incident 03 of the 2am game -->
V:Nothing is wrong underneath. The service was deployed at 2 vCPU and is pegging both. Send the readings, recommend right-sizing, and decline the host order. 2 reads.

## incident-03-log-5
<!-- Shown: line 5 of the terminal log in incident 03 of the 2am game -->
C:cited · Until you’ve defined good|cited · Consumer vs provider realms

## incident-03-debrief-heading
<!-- Shown: the heading of the debrief of incident 03 of the 2am game -->
What the four green lines bought you

## incident-03-debrief
<!-- Shown: Long text. the debrief of incident 03 of the 2am game, after its heading -->
Every platform indicator was inside its line. The service was **pegging 100% of the 2 vCPU it was deployed with**, a number chosen in a meeting, with no measure behind it. The complaint was real. The diagnosis in the ticket was not.

**This is the night the thesis earns its keep.** Without a defined level of good, every complaint has to be treated as a crisis, and every crisis becomes a purchase order. A measured definition of good is what lets you say no at 3am and be right at 9am.

**The action is a reply, with numbers.** Four readings, one guest metric, one recommendation. Players hate this incident. Operators remember it.

- cited · Until you’ve defined good
- cited · Consumer vs provider realms
- cited · Sizing from measurement

## incident-04-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 04 of the 2am game -->
The balloon

## incident-04-em
<!-- Shown: the emphasised end of the incident headline in incident 04 of the 2am game -->
says memory is fine.

## incident-04-eyebrow
<!-- Shown: the small line above the headline in incident 04 of the 2am game -->
Incident 04 · HQ-PROD-01

## incident-04-h1
<!-- Shown: the headline in incident 04 of the 2am game -->
Payroll is timing out and the wallboard says memory is fine.

## incident-04-lede
<!-- Shown: the line under the headline in incident 04 of the 2am game -->
Free memory is not the same as fast memory. One counter knows the difference.

## incident-04-sev
<!-- Shown: the severity of the ticket in incident 04 of the 2am game -->
P2

## incident-04-code
<!-- Shown: the ticket number and its sender in incident 04 of the 2am game -->
INC-40611 · Service Desk

## incident-04-body
<!-- Shown: the ticket text in incident 04 of the 2am game -->
“PAY-APP and PAY-DB timing out since 01:15. Wallboard shows 71% memory used, no alerts. Payroll run starts at 06:00. Need this fixed before then.”

## incident-04-meta
<!-- Shown: the line of affected systems in incident 04 of the 2am game -->
affected: PAY tier (6 VMs) · cluster HQ-PROD-01

## incident-04-chip-1
<!-- Shown: chip 1 under the ticket in incident 04 of the 2am game -->
HQ-PROD-01 · 8 hosts

## incident-04-chip-2
<!-- Shown: chip 2 under the ticket in incident 04 of the 2am game -->
memory 71% used

## incident-04-chip-3
<!-- Shown: chip 3 under the ticket in incident 04 of the 2am game -->
payroll run 06:00

## incident-04-chip-4
<!-- Shown: chip 4 under the ticket in incident 04 of the 2am game -->
SLA: txn < 2 s

## incident-04-counter-hmem4-label
<!-- Shown: the name of the counter hmem4 in incident 04 of the 2am game -->
Host memory usage

## incident-04-counter-hmem4-value
<!-- Shown: the reading of the counter hmem4 in incident 04 of the 2am game -->
71% avg

## incident-04-counter-hmem4-note
<!-- Shown: the note on the counter hmem4 in incident 04 of the 2am game -->
Used is not starved. It says nothing about reclaim.

## incident-04-counter-bal4-label
<!-- Shown: the name of the counter bal4 in incident 04 of the 2am game -->
Memory ballooned

## incident-04-counter-bal4-value
<!-- Shown: the reading of the counter bal4 in incident 04 of the 2am game -->
9.2 GB

## incident-04-counter-bal4-note
<!-- Shown: the note on the counter bal4 in incident 04 of the 2am game -->
The balloon driver is pulling pages back. The guests are paying for it.

## incident-04-counter-swap4-label
<!-- Shown: the name of the counter swap4 in incident 04 of the 2am game -->
Swap-in rate

## incident-04-counter-swap4-value
<!-- Shown: the reading of the counter swap4 in incident 04 of the 2am game -->
380 MB/min

## incident-04-counter-swap4-note
<!-- Shown: the note on the counter swap4 in incident 04 of the 2am game -->
Pages coming back from disk. The slow kind of memory.

## incident-04-counter-ready4-label
<!-- Shown: the name of the counter ready4 in incident 04 of the 2am game -->
VM CPU Ready

## incident-04-counter-ready4-value
<!-- Shown: the reading of the counter ready4 in incident 04 of the 2am game -->
1.1%

## incident-04-counter-ready4-note
<!-- Shown: the note on the counter ready4 in incident 04 of the 2am game -->
Not a CPU night.

## incident-04-counter-disk4-label
<!-- Shown: the name of the counter disk4 in incident 04 of the 2am game -->
Disk latency

## incident-04-counter-disk4-value
<!-- Shown: the reading of the counter disk4 in incident 04 of the 2am game -->
6.0 ms

## incident-04-counter-disk4-note
<!-- Shown: the note on the counter disk4 in incident 04 of the 2am game -->
Under the line. Not the story.

## incident-04-counter-chg4-label
<!-- Shown: the name of the counter chg4 in incident 04 of the 2am game -->
Change log

## incident-04-counter-chg4-value
<!-- Shown: the reading of the counter chg4 in incident 04 of the 2am game -->
RPT-13 · +64 GB

## incident-04-counter-chg4-note
<!-- Shown: the note on the counter chg4 in incident 04 of the 2am game -->
A reporting VM grew by 64 GB yesterday. Sized in a hurry.

## incident-04-counter-net4-label
<!-- Shown: the name of the counter net4 in incident 04 of the 2am game -->
Dropped TX packets

## incident-04-counter-net4-value
<!-- Shown: the reading of the counter net4 in incident 04 of the 2am game -->
0

## incident-04-counter-net4-note
<!-- Shown: the note on the counter net4 in incident 04 of the 2am game -->
The network is clean.

## incident-04-counter-ha4-label
<!-- Shown: the name of the counter ha4 in incident 04 of the 2am game -->
HA events

## incident-04-counter-ha4-value
<!-- Shown: the reading of the counter ha4 in incident 04 of the 2am game -->
0 tonight

## incident-04-counter-ha4-note
<!-- Shown: the note on the counter ha4 in incident 04 of the 2am game -->
Nothing failed. Nothing moved.

## incident-04-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 04 of the 2am game -->
Memory pressure

## incident-04-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 04 of the 2am game -->
the balloon is reclaiming pages from the tier

## incident-04-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 04 of the 2am game -->
CPU contention

## incident-04-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 04 of the 2am game -->
the tier is queueing for the scheduler

## incident-04-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 04 of the 2am game -->
Storage latency

## incident-04-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 04 of the 2am game -->
the datastore is slow underneath

## incident-04-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 04 of the 2am game -->
Nothing is wrong

## incident-04-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 04 of the 2am game -->
71% used is comfortable; push back

## incident-04-action-1-title
<!-- Shown: the title of action option 1 in incident 04 of the 2am game -->
Right-size RPT-13, release the pressure

## incident-04-action-1-detail
<!-- Shown: the line under action option 1 in incident 04 of the 2am game -->
take back the 64 GB nobody measured

## incident-04-action-2-title
<!-- Shown: the title of action option 2 in incident 04 of the 2am game -->
Add RAM to every host

## incident-04-action-2-detail
<!-- Shown: the line under action option 2 in incident 04 of the 2am game -->
a purchase order for one bad sizing

## incident-04-action-3-title
<!-- Shown: the title of action option 3 in incident 04 of the 2am game -->
Reboot PAY-DB

## incident-04-action-3-detail
<!-- Shown: the line under action option 3 in incident 04 of the 2am game -->
it comes back to the same balloon

## incident-04-action-4-title
<!-- Shown: the title of action option 4 in incident 04 of the 2am game -->
Move the PAY tier to another cluster

## incident-04-action-4-detail
<!-- Shown: the line under action option 4 in incident 04 of the 2am game -->
carries the problem somewhere new

## incident-04-parline
<!-- Shown: the par line shown after the answer in incident 04 of the 2am game -->
Memory ballooned, then the change log.

## incident-04-hint
<!-- Shown: the hint in incident 04 of the 2am game -->
Used memory is a stock. Find the counter that shows movement.

## incident-04-alert-1
<!-- Shown: bridge alert 1 in incident 04 of the 2am game -->
Payroll lead asking for a 06:00 go or no-go.

## incident-04-alert-2
<!-- Shown: bridge alert 2 in incident 04 of the 2am game -->
Duty manager wants an update on the hour.

## incident-04-log-1
<!-- Shown: line 1 of the terminal log in incident 04 of the 2am game -->
> reading memory ballooned … 9.2 GB reclaimed across HQ-PROD-01. Guests are queueing on pages.

## incident-04-log-2
<!-- Shown: line 2 of the terminal log in incident 04 of the 2am game -->
> reading change log … RPT-13 grew by 64 GB yesterday, no measurement attached.

## incident-04-log-4
<!-- Shown: line 4 of the terminal log in incident 04 of the 2am game -->
V:Memory pressure from one oversized reporting VM. Right-size RPT-13 and the balloon deflates before the payroll run. 2 reads.

## incident-04-log-5
<!-- Shown: line 5 of the terminal log in incident 04 of the 2am game -->
C:cited · Ballooning and reclaim|cited · Sizing from measurement

## incident-04-debrief-heading
<!-- Shown: the heading of the debrief of incident 04 of the 2am game -->
What happened at 01:15

## incident-04-debrief
<!-- Shown: Long text. the debrief of incident 04 of the 2am game, after its heading -->
RPT-13 was grown by 64 GB with no measurement behind it. The hosts ran short, the balloon driver started reclaiming, and **9.2 GB of guest pages went back to the hypervisor while the wallboard showed 71% used**. Payroll queued on pages that were no longer there.

**Used is a stock; ballooning and swap are flows.** The stock looked fine all night. The flows told the story in one read.

- cited · Ballooning and reclaim
- cited · Sizing from measurement

## incident-05-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 05 of the 2am game -->
The flapping uplink

## incident-05-em
<!-- Shown: the emphasised end of the incident headline in incident 05 of the 2am game -->
comes back clean.

## incident-05-eyebrow
<!-- Shown: the small line above the headline in incident 05 of the 2am game -->
Incident 05 · HQ-PROD-02

## incident-05-h1
<!-- Shown: the headline in incident 05 of the 2am game -->
Voice calls are dropping and every ping comes back clean.

## incident-05-lede
<!-- Shown: the line under the headline in incident 05 of the 2am game -->
An average can behave while every eighth packet does not.

## incident-05-sev
<!-- Shown: the severity of the ticket in incident 05 of the 2am game -->
P2

## incident-05-code
<!-- Shown: the ticket number and its sender in incident 05 of the 2am game -->
INC-40655 · NOC

## incident-05-body
<!-- Shown: the ticket text in incident 05 of the 2am game -->
“VOIP-GW dropping calls mid-stream since 01:50. NOC pings are clean and monitoring is green. Service desk queue is growing. Need a direction.”

## incident-05-meta
<!-- Shown: the line of affected systems in incident 05 of the 2am game -->
affected: VOIP-GW (2 VMs) · cluster HQ-PROD-02

## incident-05-chip-1
<!-- Shown: chip 1 under the ticket in incident 05 of the 2am game -->
HQ-PROD-02 · 6 hosts

## incident-05-chip-2
<!-- Shown: chip 2 under the ticket in incident 05 of the 2am game -->
pings clean

## incident-05-chip-3
<!-- Shown: chip 3 under the ticket in incident 05 of the 2am game -->
drops began 01:50

## incident-05-chip-4
<!-- Shown: chip 4 under the ticket in incident 05 of the 2am game -->
SLA: MOS > 4.0

## incident-05-counter-net5-label
<!-- Shown: the name of the counter net5 in incident 05 of the 2am game -->
Dropped TX packets

## incident-05-counter-net5-value
<!-- Shown: the reading of the counter net5 in incident 05 of the 2am game -->
1 in 8 · vmnic3

## incident-05-counter-net5-note
<!-- Shown: the note on the counter net5 in incident 05 of the 2am game -->
Not zero. One uplink is dropping under load.

## incident-05-counter-link5-label
<!-- Shown: the name of the counter link5 in incident 05 of the 2am game -->
Uplink link state

## incident-05-counter-link5-value
<!-- Shown: the reading of the counter link5 in incident 05 of the 2am game -->
11 flaps · 01:50

## incident-05-counter-link5-note
<!-- Shown: the note on the counter link5 in incident 05 of the 2am game -->
vmnic3 has bounced eleven times. Hardware, on a timer.

## incident-05-counter-vmo5-label
<!-- Shown: the name of the counter vmo5 in incident 05 of the 2am game -->
vMotion history

## incident-05-counter-vmo5-value
<!-- Shown: the reading of the counter vmo5 in incident 05 of the 2am game -->
2 · 01:48

## incident-05-counter-vmo5-note
<!-- Shown: the note on the counter vmo5 in incident 05 of the 2am game -->
Both gateways landed on ESX-11 at 01:48. The drops started two minutes later.

## incident-05-counter-ready5-label
<!-- Shown: the name of the counter ready5 in incident 05 of the 2am game -->
VM CPU Ready

## incident-05-counter-ready5-value
<!-- Shown: the reading of the counter ready5 in incident 05 of the 2am game -->
0.9%

## incident-05-counter-ready5-note
<!-- Shown: the note on the counter ready5 in incident 05 of the 2am game -->
Not a CPU night.

## incident-05-counter-usage5-label
<!-- Shown: the name of the counter usage5 in incident 05 of the 2am game -->
Host CPU usage

## incident-05-counter-usage5-value
<!-- Shown: the reading of the counter usage5 in incident 05 of the 2am game -->
41% avg

## incident-05-counter-usage5-note
<!-- Shown: the note on the counter usage5 in incident 05 of the 2am game -->
Comfortable everywhere.

## incident-05-counter-disk5-label
<!-- Shown: the name of the counter disk5 in incident 05 of the 2am game -->
Disk latency

## incident-05-counter-disk5-value
<!-- Shown: the reading of the counter disk5 in incident 05 of the 2am game -->
3.8 ms

## incident-05-counter-disk5-note
<!-- Shown: the note on the counter disk5 in incident 05 of the 2am game -->
Storage is quiet.

## incident-05-counter-bal5-label
<!-- Shown: the name of the counter bal5 in incident 05 of the 2am game -->
Memory ballooned

## incident-05-counter-bal5-value
<!-- Shown: the reading of the counter bal5 in incident 05 of the 2am game -->
0 MB

## incident-05-counter-bal5-note
<!-- Shown: the note on the counter bal5 in incident 05 of the 2am game -->
Memory is quiet.

## incident-05-counter-chg5-label
<!-- Shown: the name of the counter chg5 in incident 05 of the 2am game -->
Change log

## incident-05-counter-chg5-value
<!-- Shown: the reading of the counter chg5 in incident 05 of the 2am game -->
no changes

## incident-05-counter-chg5-note
<!-- Shown: the note on the counter chg5 in incident 05 of the 2am game -->
Nobody touched it. Hardware does not file tickets.

## incident-05-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 05 of the 2am game -->
Network loss

## incident-05-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 05 of the 2am game -->
packets are being dropped on a host uplink

## incident-05-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 05 of the 2am game -->
CPU contention

## incident-05-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 05 of the 2am game -->
the gateways are queueing for the scheduler

## incident-05-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 05 of the 2am game -->
Storage latency

## incident-05-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 05 of the 2am game -->
the datastore is slow underneath

## incident-05-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 05 of the 2am game -->
Nothing is wrong

## incident-05-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 05 of the 2am game -->
pings are clean; push back on the ticket

## incident-05-action-1-title
<!-- Shown: the title of action option 1 in incident 05 of the 2am game -->
Move the gateways off ESX-11, flag vmnic3

## incident-05-action-1-detail
<!-- Shown: the line under action option 1 in incident 05 of the 2am game -->
one vMotion, one hardware ticket

## incident-05-action-2-title
<!-- Shown: the title of action option 2 in incident 05 of the 2am game -->
Reboot both gateways

## incident-05-action-2-detail
<!-- Shown: the line under action option 2 in incident 05 of the 2am game -->
they come back to the same uplink

## incident-05-action-3-title
<!-- Shown: the title of action option 3 in incident 05 of the 2am game -->
Escalate to the carrier

## incident-05-action-3-detail
<!-- Shown: the line under action option 3 in incident 05 of the 2am game -->
the loss is inside your own rack

## incident-05-action-4-title
<!-- Shown: the title of action option 4 in incident 05 of the 2am game -->
Replace the switch pair

## incident-05-action-4-detail
<!-- Shown: the line under action option 4 in incident 05 of the 2am game -->
a forklift for one bad port

## incident-05-parline
<!-- Shown: the par line shown after the answer in incident 05 of the 2am game -->
Dropped TX packets, then the uplink state.

## incident-05-hint
<!-- Shown: the hint in incident 05 of the 2am game -->
Pings sample the path. Find the counter that counts every packet.

## incident-05-alert-1
<!-- Shown: bridge alert 1 in incident 05 of the 2am game -->
NOC raising severity on the voice queue.

## incident-05-alert-2
<!-- Shown: bridge alert 2 in incident 05 of the 2am game -->
Facilities asked to walk the floor with a torch.

## incident-05-log-1
<!-- Shown: line 1 of the terminal log in incident 05 of the 2am game -->
> reading dropped TX packets … 1 in 8 on vmnic3, ESX-11. Pings survive; calls do not.

## incident-05-log-2
<!-- Shown: line 2 of the terminal log in incident 05 of the 2am game -->
> reading uplink state … 11 flaps since 01:50, right after both gateways landed on ESX-11.

## incident-05-log-4
<!-- Shown: line 4 of the terminal log in incident 05 of the 2am game -->
V:Network loss on one flapping uplink. Move the gateways off ESX-11 and raise a hardware case for vmnic3. 2 reads.

## incident-05-log-5
<!-- Shown: line 5 of the terminal log in incident 05 of the 2am game -->
C:cited · Reading the network counters|cited · Contention is the only proof

## incident-05-debrief-heading
<!-- Shown: the heading of the debrief of incident 05 of the 2am game -->
What happened at 01:48

## incident-05-debrief
<!-- Shown: Long text. the debrief of incident 05 of the 2am game, after its heading -->
DRS placed both voice gateways on ESX-11. Two minutes later vmnic3 began to flap, and **one packet in eight went missing while every ping came back clean**. Voice notices what a ping never will.

**Samples reassure; counters count.** The drop counter was the whole diagnosis. The uplink log named the part to replace.

- cited · Reading the network counters
- cited · Averages and tails

## incident-06-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 06 of the 2am game -->
The open snapshot

## incident-06-em
<!-- Shown: the emphasised end of the incident headline in incident 06 of the 2am game -->
filling itself.

## incident-06-eyebrow
<!-- Shown: the small line above the headline in incident 06 of the 2am game -->
Incident 06 · DS-PROD-01

## incident-06-h1
<!-- Shown: the headline in incident 06 of the 2am game -->
The backup failed and now a datastore is filling itself.

## incident-06-lede
<!-- Shown: the line under the headline in incident 06 of the 2am game -->
Nothing is writing more data. Something is keeping more of it.

## incident-06-sev
<!-- Shown: the severity of the ticket in incident 06 of the 2am game -->
P2

## incident-06-code
<!-- Shown: the ticket number and its sender in incident 06 of the 2am game -->
INC-40702 · Backup team

## incident-06-body
<!-- Shown: the ticket text in incident 06 of the 2am game -->
“DS-PROD-01 at 91% and climbing. The overnight backup failed at 01:30. Nothing new deployed. At this rate it is full before 05:00.”

## incident-06-meta
<!-- Shown: the line of affected systems in incident 06 of the 2am game -->
affected: DS-PROD-01 · 34 VMs

## incident-06-chip-1
<!-- Shown: chip 1 under the ticket in incident 06 of the 2am game -->
DS-PROD-01 · 12 TB

## incident-06-chip-2
<!-- Shown: chip 2 under the ticket in incident 06 of the 2am game -->
91% full, climbing

## incident-06-chip-3
<!-- Shown: chip 3 under the ticket in incident 06 of the 2am game -->
backup failed 01:30

## incident-06-chip-4
<!-- Shown: chip 4 under the ticket in incident 06 of the 2am game -->
line: 85% capacity

## incident-06-counter-snap6-label
<!-- Shown: the name of the counter snap6 in incident 06 of the 2am game -->
Snapshot age

## incident-06-counter-snap6-value
<!-- Shown: the reading of the counter snap6 in incident 06 of the 2am game -->
ORA-02 · 3 open

## incident-06-counter-snap6-note
<!-- Shown: the note on the counter snap6 in incident 06 of the 2am game -->
The failed backup left its snapshots open. The deltas are the growth.

## incident-06-counter-grow6-label
<!-- Shown: the name of the counter grow6 in incident 06 of the 2am game -->
Datastore growth

## incident-06-counter-grow6-value
<!-- Shown: the reading of the counter grow6 in incident 06 of the 2am game -->
+38 GB/hr

## incident-06-counter-grow6-note
<!-- Shown: the note on the counter grow6 in incident 06 of the 2am game -->
A steady climb since 01:30. A leak, with a start time.

## incident-06-counter-bak6-label
<!-- Shown: the name of the counter bak6 in incident 06 of the 2am game -->
Backup job log

## incident-06-counter-bak6-value
<!-- Shown: the reading of the counter bak6 in incident 06 of the 2am game -->
failed 01:30

## incident-06-counter-bak6-note
<!-- Shown: the note on the counter bak6 in incident 06 of the 2am game -->
Died mid-job. Cleanup never ran.

## incident-06-counter-disk6-label
<!-- Shown: the name of the counter disk6 in incident 06 of the 2am game -->
Disk latency

## incident-06-counter-disk6-value
<!-- Shown: the reading of the counter disk6 in incident 06 of the 2am game -->
8.9 ms

## incident-06-counter-disk6-note
<!-- Shown: the note on the counter disk6 in incident 06 of the 2am game -->
Rising with the chain, still under the line.

## incident-06-counter-ready6-label
<!-- Shown: the name of the counter ready6 in incident 06 of the 2am game -->
VM CPU Ready

## incident-06-counter-ready6-value
<!-- Shown: the reading of the counter ready6 in incident 06 of the 2am game -->
0.7%

## incident-06-counter-ready6-note
<!-- Shown: the note on the counter ready6 in incident 06 of the 2am game -->
Not a CPU night.

## incident-06-counter-bal6-label
<!-- Shown: the name of the counter bal6 in incident 06 of the 2am game -->
Memory ballooned

## incident-06-counter-bal6-value
<!-- Shown: the reading of the counter bal6 in incident 06 of the 2am game -->
0 MB

## incident-06-counter-bal6-note
<!-- Shown: the note on the counter bal6 in incident 06 of the 2am game -->
Memory is quiet.

## incident-06-counter-net6-label
<!-- Shown: the name of the counter net6 in incident 06 of the 2am game -->
Dropped TX packets

## incident-06-counter-net6-value
<!-- Shown: the reading of the counter net6 in incident 06 of the 2am game -->
0

## incident-06-counter-net6-note
<!-- Shown: the note on the counter net6 in incident 06 of the 2am game -->
The network is clean.

## incident-06-counter-chg6-label
<!-- Shown: the name of the counter chg6 in incident 06 of the 2am game -->
Change log

## incident-06-counter-chg6-value
<!-- Shown: the reading of the counter chg6 in incident 06 of the 2am game -->
no changes

## incident-06-counter-chg6-note
<!-- Shown: the note on the counter chg6 in incident 06 of the 2am game -->
Nothing deployed. The growth has another author.

## incident-06-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 06 of the 2am game -->
Open snapshots growing under ORA-02

## incident-06-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 06 of the 2am game -->
the failed backup left deltas accruing

## incident-06-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 06 of the 2am game -->
Runaway application writes

## incident-06-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 06 of the 2am game -->
something inside a guest is filling the disk

## incident-06-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 06 of the 2am game -->
Thin-provisioning overcommit

## incident-06-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 06 of the 2am game -->
the maths finally caught up

## incident-06-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 06 of the 2am game -->
The array is failing

## incident-06-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 06 of the 2am game -->
capacity is misreporting

## incident-06-action-1-title
<!-- Shown: the title of action option 1 in incident 06 of the 2am game -->
Consolidate the snapshots, rerun the backup

## incident-06-action-1-detail
<!-- Shown: the line under action option 1 in incident 06 of the 2am game -->
close the deltas, then let the job finish

## incident-06-action-2-title
<!-- Shown: the title of action option 2 in incident 06 of the 2am game -->
Extend the datastore

## incident-06-action-2-detail
<!-- Shown: the line under action option 2 in incident 06 of the 2am game -->
buys hours and fixes nothing

## incident-06-action-3-title
<!-- Shown: the title of action option 3 in incident 06 of the 2am game -->
Storage vMotion ORA-02 at 3am

## incident-06-action-3-detail
<!-- Shown: the line under action option 3 in incident 06 of the 2am game -->
moving a growing thing does not stop it growing

## incident-06-action-4-title
<!-- Shown: the title of action option 4 in incident 06 of the 2am game -->
Power off ORA-02

## incident-06-action-4-detail
<!-- Shown: the line under action option 4 in incident 06 of the 2am game -->
the snapshots stay open either way

## incident-06-parline
<!-- Shown: the par line shown after the answer in incident 06 of the 2am game -->
Snapshot age, then the backup log.

## incident-06-hint
<!-- Shown: the hint in incident 06 of the 2am game -->
Nothing new is being written. Ask what is being kept.

## incident-06-alert-1
<!-- Shown: bridge alert 1 in incident 06 of the 2am game -->
Capacity alert crossed 92%.

## incident-06-alert-2
<!-- Shown: bridge alert 2 in incident 06 of the 2am game -->
DBA on call asking whether to stop the overnight batch.

## incident-06-log-1
<!-- Shown: line 1 of the terminal log in incident 06 of the 2am game -->
> reading snapshot age … ORA-02 holding 3 open snapshots since 01:30. Deltas growing.

## incident-06-log-2
<!-- Shown: line 2 of the terminal log in incident 06 of the 2am game -->
> reading backup log … job died mid-run; consolidation never happened.

## incident-06-log-4
<!-- Shown: line 4 of the terminal log in incident 06 of the 2am game -->
V:Open snapshots from a failed backup. Consolidate ORA-02, rerun the job, and the datastore stops eating itself. 2 reads.

## incident-06-log-5
<!-- Shown: line 5 of the terminal log in incident 06 of the 2am game -->
C:cited · Snapshots are not backups|cited · Reading the storage counters

## incident-06-debrief-heading
<!-- Shown: the heading of the debrief of incident 06 of the 2am game -->
What happened at 01:30

## incident-06-debrief
<!-- Shown: Long text. the debrief of incident 06 of the 2am game, after its heading -->
The backup job died mid-run and never cleaned up. ORA-02 kept three snapshots open, and every write since has landed in the deltas: **38 GB an hour on a datastore already past its 85% line**.

**Growth without new writes means history is being kept.** One look at snapshot age named it; the backup log explained it. Extending the datastore would have fed the leak.

- cited · Snapshots are not backups
- cited · Reading the storage counters

## incident-07-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 07 of the 2am game -->
The rule from 2019

## incident-07-em
<!-- Shown: the emphasised end of the incident headline in incident 07 of the 2am game -->
sit idle.

## incident-07-eyebrow
<!-- Shown: the small line above the headline in incident 07 of the 2am game -->
Incident 07 · HQ-PROD-02

## incident-07-h1
<!-- Shown: the headline in incident 07 of the 2am game -->
One host is sweating while five neighbours sit idle.

## incident-07-lede
<!-- Shown: the line under the headline in incident 07 of the 2am game -->
The scheduler is allowed to fix this. Something told it not to.

## incident-07-sev
<!-- Shown: the severity of the ticket in incident 07 of the 2am game -->
P3

## incident-07-code
<!-- Shown: the ticket number and its sender in incident 07 of the 2am game -->
INC-40733 · App Engineering

## incident-07-body
<!-- Shown: the ticket text in incident 07 of the 2am game -->
“MID-TIER slow every evening peak. We watched the console: ESX-04 is at 92% while the rest of the cluster naps. Why is your scheduler broken?”

## incident-07-meta
<!-- Shown: the line of affected systems in incident 07 of the 2am game -->
affected: MID-TIER (9 VMs) · cluster HQ-PROD-02

## incident-07-chip-1
<!-- Shown: chip 1 under the ticket in incident 07 of the 2am game -->
HQ-PROD-02 · 6 hosts

## incident-07-chip-2
<!-- Shown: chip 2 under the ticket in incident 07 of the 2am game -->
ESX-04 at 92%

## incident-07-chip-3
<!-- Shown: chip 3 under the ticket in incident 07 of the 2am game -->
cluster avg 31%

## incident-07-chip-4
<!-- Shown: chip 4 under the ticket in incident 07 of the 2am game -->
SLA: p95 < 800 ms

## incident-07-counter-rule7-label
<!-- Shown: the name of the counter rule7 in incident 07 of the 2am game -->
DRS rules

## incident-07-counter-rule7-value
<!-- Shown: the reading of the counter rule7 in incident 07 of the 2am game -->
must-run · 9 VMs

## incident-07-counter-rule7-note
<!-- Shown: the note on the counter rule7 in incident 07 of the 2am game -->
A 2019 rule pins MID-TIER to ESX-04. The author left in 2021.

## incident-07-counter-usage7-label
<!-- Shown: the name of the counter usage7 in incident 07 of the 2am game -->
Host CPU usage

## incident-07-counter-usage7-value
<!-- Shown: the reading of the counter usage7 in incident 07 of the 2am game -->
ESX-04 92%

## incident-07-counter-usage7-note
<!-- Shown: the note on the counter usage7 in incident 07 of the 2am game -->
One hot host in a cool cluster. That shape means a rule.

## incident-07-counter-ready7-label
<!-- Shown: the name of the counter ready7 in incident 07 of the 2am game -->
VM CPU Ready

## incident-07-counter-ready7-value
<!-- Shown: the reading of the counter ready7 in incident 07 of the 2am game -->
4.9% on ESX-04

## incident-07-counter-ready7-note
<!-- Shown: the note on the counter ready7 in incident 07 of the 2am game -->
Queueing, but only where the pin is.

## incident-07-counter-drs7-label
<!-- Shown: the name of the counter drs7 in incident 07 of the 2am game -->
DRS migrations

## incident-07-counter-drs7-value
<!-- Shown: the reading of the counter drs7 in incident 07 of the 2am game -->
0 tonight

## incident-07-counter-drs7-note
<!-- Shown: the note on the counter drs7 in incident 07 of the 2am game -->
The scheduler wants to move them. Something says no.

## incident-07-counter-disk7-label
<!-- Shown: the name of the counter disk7 in incident 07 of the 2am game -->
Disk latency

## incident-07-counter-disk7-value
<!-- Shown: the reading of the counter disk7 in incident 07 of the 2am game -->
4.4 ms

## incident-07-counter-disk7-note
<!-- Shown: the note on the counter disk7 in incident 07 of the 2am game -->
Storage is quiet.

## incident-07-counter-bal7-label
<!-- Shown: the name of the counter bal7 in incident 07 of the 2am game -->
Memory ballooned

## incident-07-counter-bal7-value
<!-- Shown: the reading of the counter bal7 in incident 07 of the 2am game -->
0 MB

## incident-07-counter-bal7-note
<!-- Shown: the note on the counter bal7 in incident 07 of the 2am game -->
Memory is quiet.

## incident-07-counter-net7-label
<!-- Shown: the name of the counter net7 in incident 07 of the 2am game -->
Dropped TX packets

## incident-07-counter-net7-value
<!-- Shown: the reading of the counter net7 in incident 07 of the 2am game -->
0

## incident-07-counter-net7-note
<!-- Shown: the note on the counter net7 in incident 07 of the 2am game -->
The network is clean.

## incident-07-counter-chg7-label
<!-- Shown: the name of the counter chg7 in incident 07 of the 2am game -->
Change log

## incident-07-counter-chg7-value
<!-- Shown: the reading of the counter chg7 in incident 07 of the 2am game -->
no changes

## incident-07-counter-chg7-note
<!-- Shown: the note on the counter chg7 in incident 07 of the 2am game -->
The rule is older than the log retention.

## incident-07-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 07 of the 2am game -->
An old rule is pinning the tier to one host

## incident-07-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 07 of the 2am game -->
the scheduler is obeying its rule

## incident-07-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 07 of the 2am game -->
The cluster is undersized

## incident-07-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 07 of the 2am game -->
they are right; order hosts

## incident-07-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 07 of the 2am game -->
Storage latency under ESX-04

## incident-07-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 07 of the 2am game -->
the datastore is slow beneath it

## incident-07-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 07 of the 2am game -->
Memory pressure on ESX-04

## incident-07-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 07 of the 2am game -->
ballooning is stealing pages

## incident-07-action-1-title
<!-- Shown: the title of action option 1 in incident 07 of the 2am game -->
Retire the rule, let DRS spread the tier

## incident-07-action-1-detail
<!-- Shown: the line under action option 1 in incident 07 of the 2am game -->
delete nine words from 2019

## incident-07-action-2-title
<!-- Shown: the title of action option 2 in incident 07 of the 2am game -->
Order two hosts

## incident-07-action-2-detail
<!-- Shown: the line under action option 2 in incident 07 of the 2am game -->
buying around a config line

## incident-07-action-3-title
<!-- Shown: the title of action option 3 in incident 07 of the 2am game -->
Reboot ESX-04

## incident-07-action-3-detail
<!-- Shown: the line under action option 3 in incident 07 of the 2am game -->
it boots back into the same rule

## incident-07-action-4-title
<!-- Shown: the title of action option 4 in incident 07 of the 2am game -->
vMotion by hand every evening

## incident-07-action-4-detail
<!-- Shown: the line under action option 4 in incident 07 of the 2am game -->
a nightly chore the scheduler would do free

## incident-07-parline
<!-- Shown: the par line shown after the answer in incident 07 of the 2am game -->
DRS rules, then host CPU usage.

## incident-07-hint
<!-- Shown: the hint in incident 07 of the 2am game -->
When one host suffers in a healthy cluster, ask what stops the scheduler.

## incident-07-alert-1
<!-- Shown: bridge alert 1 in incident 07 of the 2am game -->
App lead repeating the word broken on the bridge.

## incident-07-alert-2
<!-- Shown: bridge alert 2 in incident 07 of the 2am game -->
Duty manager wants a root cause by 07:00.

## incident-07-log-1
<!-- Shown: line 1 of the terminal log in incident 07 of the 2am game -->
> reading DRS rules … must-run pins all 9 MID-TIER VMs to ESX-04. Dated 2019.

## incident-07-log-2
<!-- Shown: line 2 of the terminal log in incident 07 of the 2am game -->
> reading host CPU … ESX-04 at 92%, five hosts averaging 31%. The cluster is fine; the rule is not.

## incident-07-log-4
<!-- Shown: line 4 of the terminal log in incident 07 of the 2am game -->
V:An obsolete placement rule is the cause, and the scheduler works. Retire it, let DRS spread the tier, and the peak flattens tonight. 2 reads.

## incident-07-log-5
<!-- Shown: line 5 of the terminal log in incident 07 of the 2am game -->
C:cited · Rules outlive reasons|cited · CPU Ready and contention

## incident-07-debrief-heading
<!-- Shown: the heading of the debrief of incident 07 of the 2am game -->
What the scheduler was obeying

## incident-07-debrief
<!-- Shown: Long text. the debrief of incident 07 of the 2am game, after its heading -->
A must-run rule from 2019 pinned all nine MID-TIER VMs to ESX-04. Every evening peak, **one host hit 92% while five sat near 31%**, and DRS watched with its hands tied.

**Config outlives context.** The rule had an author, and the author had a reason, and both were gone. The fix deleted nine words; the alternative bought two servers.

- cited · Rules outlive reasons
- cited · CPU Ready and contention

## incident-08-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 08 of the 2am game -->
The hotel wifi

## incident-08-em
<!-- Shown: the emphasised end of the incident headline in incident 08 of the 2am game -->
says the platform is down.

## incident-08-eyebrow
<!-- Shown: the small line above the headline in incident 08 of the 2am game -->
Incident 08 · FIN-DASH

## incident-08-h1
<!-- Shown: the headline in incident 08 of the 2am game -->
A director on hotel wifi says the platform is down.

## incident-08-lede
<!-- Shown: the line under the headline in incident 08 of the 2am game -->
The estate answers in under a second. The complaint is coming from 9,000 miles away.

## incident-08-sev
<!-- Shown: the severity of the ticket in incident 08 of the 2am game -->
P3

## incident-08-code
<!-- Shown: the ticket number and its sender in incident 08 of the 2am game -->
INC-40781 · Exec support

## incident-08-body
<!-- Shown: the ticket text in incident 08 of the 2am game -->
“Director cannot open the finance dashboard from the hotel. Says the platform is down and wants the duty engineer woken. Board pack due at 08:00.”

## incident-08-meta
<!-- Shown: the line of affected systems in incident 08 of the 2am game -->
affected: FIN-DASH (3 VMs) · one remote session

## incident-08-chip-1
<!-- Shown: chip 1 under the ticket in incident 08 of the 2am game -->
FIN-DASH · 3 VMs

## incident-08-chip-2
<!-- Shown: chip 2 under the ticket in incident 08 of the 2am game -->
platform lines green

## incident-08-chip-3
<!-- Shown: chip 3 under the ticket in incident 08 of the 2am game -->
user on hotel VPN

## incident-08-chip-4
<!-- Shown: chip 4 under the ticket in incident 08 of the 2am game -->
SLA: page < 1 s

## incident-08-counter-sess8-label
<!-- Shown: the name of the counter sess8 in incident 08 of the 2am game -->
Session log

## incident-08-counter-sess8-value
<!-- Shown: the reading of the counter sess8 in incident 08 of the 2am game -->
1 user · RTT 260 ms

## incident-08-counter-sess8-note
<!-- Shown: the note on the counter sess8 in incident 08 of the 2am game -->
One session, 260 ms round trips, retransmits climbing. The hotel end of the line.

## incident-08-counter-edge8-label
<!-- Shown: the name of the counter edge8 in incident 08 of the 2am game -->
App response, at the edge

## incident-08-counter-edge8-value
<!-- Shown: the reading of the counter edge8 in incident 08 of the 2am game -->
0.6 s

## incident-08-counter-edge8-note
<!-- Shown: the note on the counter edge8 in incident 08 of the 2am game -->
Green from inside. Keep it for the reply.

## incident-08-counter-vpn8-label
<!-- Shown: the name of the counter vpn8 in incident 08 of the 2am game -->
VPN gateway load

## incident-08-counter-vpn8-value
<!-- Shown: the reading of the counter vpn8 in incident 08 of the 2am game -->
12%

## incident-08-counter-vpn8-note
<!-- Shown: the note on the counter vpn8 in incident 08 of the 2am game -->
The gateway is bored. The line into it is not.

## incident-08-counter-ready8-label
<!-- Shown: the name of the counter ready8 in incident 08 of the 2am game -->
VM CPU Ready

## incident-08-counter-ready8-value
<!-- Shown: the reading of the counter ready8 in incident 08 of the 2am game -->
0.4%

## incident-08-counter-ready8-note
<!-- Shown: the note on the counter ready8 in incident 08 of the 2am game -->
Green.

## incident-08-counter-disk8-label
<!-- Shown: the name of the counter disk8 in incident 08 of the 2am game -->
Disk latency

## incident-08-counter-disk8-value
<!-- Shown: the reading of the counter disk8 in incident 08 of the 2am game -->
2.1 ms

## incident-08-counter-disk8-note
<!-- Shown: the note on the counter disk8 in incident 08 of the 2am game -->
Green.

## incident-08-counter-net8-label
<!-- Shown: the name of the counter net8 in incident 08 of the 2am game -->
Dropped TX packets

## incident-08-counter-net8-value
<!-- Shown: the reading of the counter net8 in incident 08 of the 2am game -->
0

## incident-08-counter-net8-note
<!-- Shown: the note on the counter net8 in incident 08 of the 2am game -->
Green. Inside the estate, anyway.

## incident-08-counter-usage8-label
<!-- Shown: the name of the counter usage8 in incident 08 of the 2am game -->
Host CPU usage

## incident-08-counter-usage8-value
<!-- Shown: the reading of the counter usage8 in incident 08 of the 2am game -->
29% avg

## incident-08-counter-usage8-note
<!-- Shown: the note on the counter usage8 in incident 08 of the 2am game -->
Plenty of room.

## incident-08-counter-chg8-label
<!-- Shown: the name of the counter chg8 in incident 08 of the 2am game -->
Change log

## incident-08-counter-chg8-value
<!-- Shown: the reading of the counter chg8 in incident 08 of the 2am game -->
no changes

## incident-08-counter-chg8-note
<!-- Shown: the note on the counter chg8 in incident 08 of the 2am game -->
Nothing moved tonight.

## incident-08-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 08 of the 2am game -->
Platform green; the problem is the user's link

## incident-08-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 08 of the 2am game -->
one session on a bad line

## incident-08-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 08 of the 2am game -->
The dashboard tier is down

## incident-08-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 08 of the 2am game -->
they are right; wake everyone

## incident-08-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 08 of the 2am game -->
Storage latency

## incident-08-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 08 of the 2am game -->
the datastore is slow underneath

## incident-08-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 08 of the 2am game -->
CPU contention

## incident-08-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 08 of the 2am game -->
the tier is queueing for the scheduler

## incident-08-action-1-title
<!-- Shown: the title of action option 1 in incident 08 of the 2am game -->
Send the readings, offer the offline board pack

## incident-08-action-1-detail
<!-- Shown: the line under action option 1 in incident 08 of the 2am game -->
numbers first, workaround attached

## incident-08-action-2-title
<!-- Shown: the title of action option 2 in incident 08 of the 2am game -->
Restart the dashboard tier

## incident-08-action-2-detail
<!-- Shown: the line under action option 2 in incident 08 of the 2am game -->
forty users pay for one hotel room

## incident-08-action-3-title
<!-- Shown: the title of action option 3 in incident 08 of the 2am game -->
Fail over to DR

## incident-08-action-3-detail
<!-- Shown: the line under action option 3 in incident 08 of the 2am game -->
a site failover for one wifi password

## incident-08-action-4-title
<!-- Shown: the title of action option 4 in incident 08 of the 2am game -->
Wake the network on-call

## incident-08-action-4-detail
<!-- Shown: the line under action option 4 in incident 08 of the 2am game -->
your network ends at the edge; this is past it

## incident-08-parline
<!-- Shown: the par line shown after the answer in incident 08 of the 2am game -->
Session log, then app response at the edge.

## incident-08-hint
<!-- Shown: the hint in incident 08 of the 2am game -->
Measure from both ends before you believe either.

## incident-08-alert-1
<!-- Shown: bridge alert 1 in incident 08 of the 2am game -->
The EA has emailed the CIO's office.

## incident-08-alert-2
<!-- Shown: bridge alert 2 in incident 08 of the 2am game -->
Duty manager asking if DR is on the table.

## incident-08-log-1
<!-- Shown: line 1 of the terminal log in incident 08 of the 2am game -->
> reading session log … one session, RTT 260 ms, retransmits climbing. Path problem.

## incident-08-log-2
<!-- Shown: line 2 of the terminal log in incident 08 of the 2am game -->
> reading edge response … 0.6 s from inside the estate. The platform is meeting its line.

## incident-08-log-4
<!-- Shown: line 4 of the terminal log in incident 08 of the 2am game -->
V:The platform is green; the session is not. Send the two readings, offer the offline pack, and decline the failover. 2 reads.

## incident-08-log-5
<!-- Shown: line 5 of the terminal log in incident 08 of the 2am game -->
C:cited · Until you’ve defined good|cited · Measure both ends

## incident-08-debrief-heading
<!-- Shown: the heading of the debrief of incident 08 of the 2am game -->
Where the slowness lived

## incident-08-debrief
<!-- Shown: Long text. the debrief of incident 08 of the 2am game, after its heading -->
Every platform line was green and the dashboard answered in 0.6 seconds from inside the estate. The director’s session was crossing hotel wifi and a VPN with **260 ms round trips and climbing retransmits**. Both facts were true. Only one was yours.

**Defined-good, measured at the edge, is what lets you decline a 4am failover politely.** The reply had two numbers and a workaround, and the board pack shipped on time.

- cited · Until you’ve defined good
- cited · Measure both ends

## incident-09-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 09 of the 2am game -->
The half that hurt

## incident-09-em
<!-- Shown: the emphasised end of the incident headline in incident 09 of the 2am game -->
never been faster.

## incident-09-eyebrow
<!-- Shown: the small line above the headline in incident 09 of the 2am game -->
Incident 09 · DS-PROD estate

## incident-09-h1
<!-- Shown: the headline in incident 09 of the 2am game -->
Half the LUNs are slow and the other half have never been faster.

## incident-09-lede
<!-- Shown: the line under the headline in incident 09 of the 2am game -->
When exactly half of anything hurts, the dividing line is the diagnosis.

## incident-09-sev
<!-- Shown: the severity of the ticket in incident 09 of the 2am game -->
P2

## incident-09-code
<!-- Shown: the ticket number and its sender in incident 09 of the 2am game -->
INC-40590 · Storage

## incident-09-body
<!-- Shown: the ticket text in incident 09 of the 2am game -->
“Latency alarms on eight LUNs since 01:20, the other eight are fine. Array vendor says the controller update completed clean. Bridge wants an answer.”

## incident-09-meta
<!-- Shown: the line of affected systems in incident 09 of the 2am game -->
affected: 8 LUNs · controller B path group

## incident-09-chip-1
<!-- Shown: chip 1 under the ticket in incident 09 of the 2am game -->
16 LUNs · 2 controllers

## incident-09-chip-2
<!-- Shown: chip 2 under the ticket in incident 09 of the 2am game -->
ctrl B updated 01:20

## incident-09-chip-3
<!-- Shown: chip 3 under the ticket in incident 09 of the 2am game -->
8 LUNs alarming

## incident-09-chip-4
<!-- Shown: chip 4 under the ticket in incident 09 of the 2am game -->
line: 10 ms

## incident-09-counter-path9-label
<!-- Shown: the name of the counter path9 in incident 09 of the 2am game -->
Storage paths

## incident-09-counter-path9-value
<!-- Shown: the reading of the counter path9 in incident 09 of the 2am game -->
8 of 16 dead

## incident-09-counter-path9-note
<!-- Shown: the note on the counter path9 in incident 09 of the 2am game -->
Failover ran at 01:20 and never failed back. Half the estate is on one path.

## incident-09-counter-disk9-label
<!-- Shown: the name of the counter disk9 in incident 09 of the 2am game -->
Disk latency

## incident-09-counter-disk9-value
<!-- Shown: the reading of the counter disk9 in incident 09 of the 2am game -->
22 ms · 8 LUNs

## incident-09-counter-disk9-note
<!-- Shown: the note on the counter disk9 in incident 09 of the 2am game -->
Only the LUNs that used to prefer controller B.

## incident-09-counter-arr9-label
<!-- Shown: the name of the counter arr9 in incident 09 of the 2am game -->
Array update log

## incident-09-counter-arr9-value
<!-- Shown: the reading of the counter arr9 in incident 09 of the 2am game -->
ctrl B · 01:20

## incident-09-counter-arr9-note
<!-- Shown: the note on the counter arr9 in incident 09 of the 2am game -->
The controller rebooted for firmware. The paths did not come back.

## incident-09-counter-qd9-label
<!-- Shown: the name of the counter qd9 in incident 09 of the 2am game -->
Datastore queue depth

## incident-09-counter-qd9-value
<!-- Shown: the reading of the counter qd9 in incident 09 of the 2am game -->
48

## incident-09-counter-qd9-note
<!-- Shown: the note on the counter qd9 in incident 09 of the 2am game -->
High, and downstream of the real problem.

## incident-09-counter-ready9-label
<!-- Shown: the name of the counter ready9 in incident 09 of the 2am game -->
VM CPU Ready

## incident-09-counter-ready9-value
<!-- Shown: the reading of the counter ready9 in incident 09 of the 2am game -->
0.8%

## incident-09-counter-ready9-note
<!-- Shown: the note on the counter ready9 in incident 09 of the 2am game -->
Not a CPU night.

## incident-09-counter-bal9-label
<!-- Shown: the name of the counter bal9 in incident 09 of the 2am game -->
Memory ballooned

## incident-09-counter-bal9-value
<!-- Shown: the reading of the counter bal9 in incident 09 of the 2am game -->
0 MB

## incident-09-counter-bal9-note
<!-- Shown: the note on the counter bal9 in incident 09 of the 2am game -->
Memory is quiet.

## incident-09-counter-net9-label
<!-- Shown: the name of the counter net9 in incident 09 of the 2am game -->
Dropped TX packets

## incident-09-counter-net9-value
<!-- Shown: the reading of the counter net9 in incident 09 of the 2am game -->
0

## incident-09-counter-net9-note
<!-- Shown: the note on the counter net9 in incident 09 of the 2am game -->
The network is clean.

## incident-09-counter-usage9-label
<!-- Shown: the name of the counter usage9 in incident 09 of the 2am game -->
Host CPU usage

## incident-09-counter-usage9-value
<!-- Shown: the reading of the counter usage9 in incident 09 of the 2am game -->
44% avg

## incident-09-counter-usage9-note
<!-- Shown: the note on the counter usage9 in incident 09 of the 2am game -->
Comfortable.

## incident-09-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 09 of the 2am game -->
Dead paths after the controller update

## incident-09-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 09 of the 2am game -->
failover worked; failback never ran

## incident-09-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 09 of the 2am game -->
The array is overloaded

## incident-09-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 09 of the 2am game -->
the update made it slower

## incident-09-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 09 of the 2am game -->
CPU contention

## incident-09-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 09 of the 2am game -->
the hosts are queueing for the scheduler

## incident-09-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 09 of the 2am game -->
Network loss

## incident-09-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 09 of the 2am game -->
packets are being dropped somewhere

## incident-09-action-1-title
<!-- Shown: the title of action option 1 in incident 09 of the 2am game -->
Rescan the HBAs, bring the paths back

## incident-09-action-1-detail
<!-- Shown: the line under action option 1 in incident 09 of the 2am game -->
the failback that never ran

## incident-09-action-2-title
<!-- Shown: the title of action option 2 in incident 09 of the 2am game -->
Roll back the firmware

## incident-09-action-2-detail
<!-- Shown: the line under action option 2 in incident 09 of the 2am game -->
the update is fine; the paths are not

## incident-09-action-3-title
<!-- Shown: the title of action option 3 in incident 09 of the 2am game -->
Storage vMotion the slow LUNs

## incident-09-action-3-detail
<!-- Shown: the line under action option 3 in incident 09 of the 2am game -->
hours of copying to dodge a rescan

## incident-09-action-4-title
<!-- Shown: the title of action option 4 in incident 09 of the 2am game -->
Restart the affected VMs

## incident-09-action-4-detail
<!-- Shown: the line under action option 4 in incident 09 of the 2am game -->
same LUNs, same path, same queue

## incident-09-parline
<!-- Shown: the par line shown after the answer in incident 09 of the 2am game -->
Storage paths, then the array update log.

## incident-09-hint
<!-- Shown: the hint in incident 09 of the 2am game -->
When exactly half of anything is slow, find what divides it in half.

## incident-09-alert-1
<!-- Shown: bridge alert 1 in incident 09 of the 2am game -->
Storage vendor joining the bridge.

## incident-09-alert-2
<!-- Shown: bridge alert 2 in incident 09 of the 2am game -->
Change manager asking whether to roll back the update.

## incident-09-log-1
<!-- Shown: line 1 of the terminal log in incident 09 of the 2am game -->
> reading storage paths … 8 of 16 dead since 01:20. Everything queueing through controller A.

## incident-09-log-2
<!-- Shown: line 2 of the terminal log in incident 09 of the 2am game -->
> reading array update log … controller B firmware at 01:20. Failover ran; failback did not.

## incident-09-log-4
<!-- Shown: line 4 of the terminal log in incident 09 of the 2am game -->
V:Dead paths after a clean update. Rescan the HBAs, watch the eight LUNs drop back under 10 ms, and leave the firmware alone. 2 reads.

## incident-09-log-5
<!-- Shown: line 5 of the terminal log in incident 09 of the 2am game -->
C:cited · Disk latency and the 10 ms line|cited · Reading the storage counters

## incident-09-debrief-heading
<!-- Shown: the heading of the debrief of incident 09 of the 2am game -->
What divided the estate in half

## incident-09-debrief
<!-- Shown: Long text. the debrief of incident 09 of the 2am game, after its heading -->
Controller B rebooted for firmware at 01:20. Multipathing failed everything over to controller A, exactly as designed, and then **never failed back: 8 of 16 paths stayed dead** and half the LUNs queued through one controller.

**The symmetry was the clue.** Exactly half slow means a dividing line, and the path table was that line. A rescan fixed at 02:00 what a firmware rollback would have argued about until dawn.

- cited · Reading the storage counters
- cited · Disk latency and the 10 ms line

## incident-10-chapter
<!-- Shown: the chapter name on the cover list and the debrief in incident 10 of the 2am game -->
The quiet failover

## incident-10-em
<!-- Shown: the emphasised end of the incident headline in incident 10 of the 2am game -->
looks normal.

## incident-10-eyebrow
<!-- Shown: the small line above the headline in incident 10 of the 2am game -->
Incident 10 · HQ-PROD-01

## incident-10-h1
<!-- Shown: the headline in incident 10 of the 2am game -->
Forty users lost their sessions at once and everything now looks normal.

## incident-10-lede
<!-- Shown: the line under the headline in incident 10 of the 2am game -->
The estate healed itself. Your job is to say what it healed from.

## incident-10-sev
<!-- Shown: the severity of the ticket in incident 10 of the 2am game -->
P2

## incident-10-code
<!-- Shown: the ticket number and its sender in incident 10 of the 2am game -->
INC-40668 · Service Desk

## incident-10-body
<!-- Shown: the ticket text in incident 10 of the 2am game -->
“Around 02:10 roughly forty users dropped at once. Everything seems back now. Wallboard green. What happened, and is it going to happen again?”

## incident-10-meta
<!-- Shown: the line of affected systems in incident 10 of the 2am game -->
affected: 18 VMs · cluster HQ-PROD-01

## incident-10-chip-1
<!-- Shown: chip 1 under the ticket in incident 10 of the 2am game -->
HQ-PROD-01 · 8 hosts

## incident-10-chip-2
<!-- Shown: chip 2 under the ticket in incident 10 of the 2am game -->
drop at ~02:10

## incident-10-chip-3
<!-- Shown: chip 3 under the ticket in incident 10 of the 2am game -->
all green now

## incident-10-chip-4
<!-- Shown: chip 4 under the ticket in incident 10 of the 2am game -->
HA: enabled

## incident-10-counter-ha10-label
<!-- Shown: the name of the counter ha10 in incident 10 of the 2am game -->
HA events

## incident-10-counter-ha10-value
<!-- Shown: the reading of the counter ha10 in incident 10 of the 2am game -->
ESX-09 · 02:11

## incident-10-counter-ha10-note
<!-- Shown: the note on the counter ha10 in incident 10 of the 2am game -->
The host purple-screened. HA restarted its 18 VMs elsewhere.

## incident-10-counter-host10-label
<!-- Shown: the name of the counter host10 in incident 10 of the 2am game -->
Host status

## incident-10-counter-host10-value
<!-- Shown: the reading of the counter host10 in incident 10 of the 2am game -->
ESX-09 down

## incident-10-counter-host10-note
<!-- Shown: the note on the counter host10 in incident 10 of the 2am game -->
Still dark. The cluster is running a host short.

## incident-10-counter-up10-label
<!-- Shown: the name of the counter up10 in incident 10 of the 2am game -->
VM uptime

## incident-10-counter-up10-value
<!-- Shown: the reading of the counter up10 in incident 10 of the 2am game -->
18 VMs · 22 min

## incident-10-counter-up10-note
<!-- Shown: the note on the counter up10 in incident 10 of the 2am game -->
Every affected VM rebooted at 02:11. One cause, forty symptoms.

## incident-10-counter-ready10-label
<!-- Shown: the name of the counter ready10 in incident 10 of the 2am game -->
VM CPU Ready

## incident-10-counter-ready10-value
<!-- Shown: the reading of the counter ready10 in incident 10 of the 2am game -->
1.8%

## incident-10-counter-ready10-note
<!-- Shown: the note on the counter ready10 in incident 10 of the 2am game -->
Up a touch with a host out. Watch it; it is not tonight's cause.

## incident-10-counter-disk10-label
<!-- Shown: the name of the counter disk10 in incident 10 of the 2am game -->
Disk latency

## incident-10-counter-disk10-value
<!-- Shown: the reading of the counter disk10 in incident 10 of the 2am game -->
5.2 ms

## incident-10-counter-disk10-note
<!-- Shown: the note on the counter disk10 in incident 10 of the 2am game -->
Storage is fine.

## incident-10-counter-net10-label
<!-- Shown: the name of the counter net10 in incident 10 of the 2am game -->
Dropped TX packets

## incident-10-counter-net10-value
<!-- Shown: the reading of the counter net10 in incident 10 of the 2am game -->
0

## incident-10-counter-net10-note
<!-- Shown: the note on the counter net10 in incident 10 of the 2am game -->
The network is clean.

## incident-10-counter-bal10-label
<!-- Shown: the name of the counter bal10 in incident 10 of the 2am game -->
Memory ballooned

## incident-10-counter-bal10-value
<!-- Shown: the reading of the counter bal10 in incident 10 of the 2am game -->
0 MB

## incident-10-counter-bal10-note
<!-- Shown: the note on the counter bal10 in incident 10 of the 2am game -->
Memory is quiet.

## incident-10-counter-chg10-label
<!-- Shown: the name of the counter chg10 in incident 10 of the 2am game -->
Change log

## incident-10-counter-chg10-value
<!-- Shown: the reading of the counter chg10 in incident 10 of the 2am game -->
no changes

## incident-10-counter-chg10-note
<!-- Shown: the note on the counter chg10 in incident 10 of the 2am game -->
Hardware does not announce itself.

## incident-10-diagnosis-1-title
<!-- Shown: the title of diagnosis option 1 in incident 10 of the 2am game -->
A host failed; HA restarted the victims

## incident-10-diagnosis-1-detail
<!-- Shown: the line under diagnosis option 1 in incident 10 of the 2am game -->
one crash, forty symptoms

## incident-10-diagnosis-2-title
<!-- Shown: the title of diagnosis option 2 in incident 10 of the 2am game -->
Network loss

## incident-10-diagnosis-2-detail
<!-- Shown: the line under diagnosis option 2 in incident 10 of the 2am game -->
a switch blinked and sessions died

## incident-10-diagnosis-3-title
<!-- Shown: the title of diagnosis option 3 in incident 10 of the 2am game -->
Storage latency

## incident-10-diagnosis-3-detail
<!-- Shown: the line under diagnosis option 3 in incident 10 of the 2am game -->
the datastore stalled the tier

## incident-10-diagnosis-4-title
<!-- Shown: the title of diagnosis option 4 in incident 10 of the 2am game -->
Nothing is wrong

## incident-10-diagnosis-4-detail
<!-- Shown: the line under diagnosis option 4 in incident 10 of the 2am game -->
it recovered; close the ticket

## incident-10-action-1-title
<!-- Shown: the title of action option 1 in incident 10 of the 2am game -->
Raise the hardware case, keep ESX-09 out, watch headroom

## incident-10-action-1-detail
<!-- Shown: the line under action option 1 in incident 10 of the 2am game -->
the fix ran itself; make the follow-up real

## incident-10-action-2-title
<!-- Shown: the title of action option 2 in incident 10 of the 2am game -->
Bring ESX-09 straight back

## incident-10-action-2-detail
<!-- Shown: the line under action option 2 in incident 10 of the 2am game -->
a host that crashes once explains itself first

## incident-10-action-3-title
<!-- Shown: the title of action option 3 in incident 10 of the 2am game -->
Reboot the affected VMs again

## incident-10-action-3-detail
<!-- Shown: the line under action option 3 in incident 10 of the 2am game -->
they have rebooted quite enough

## incident-10-action-4-title
<!-- Shown: the title of action option 4 in incident 10 of the 2am game -->
Close the ticket, all green

## incident-10-action-4-detail
<!-- Shown: the line under action option 4 in incident 10 of the 2am game -->
green now does not answer what happened

## incident-10-parline
<!-- Shown: the par line shown after the answer in incident 10 of the 2am game -->
HA events, then host status.

## incident-10-hint
<!-- Shown: the hint in incident 10 of the 2am game -->
Forty at once is never forty problems. Find the one thing they shared.

## incident-10-alert-1
<!-- Shown: bridge alert 1 in incident 10 of the 2am game -->
Service desk logging session-loss tickets in bulk.

## incident-10-alert-2
<!-- Shown: bridge alert 2 in incident 10 of the 2am game -->
Ops manager asking if more hosts are at risk.

## incident-10-log-1
<!-- Shown: line 1 of the terminal log in incident 10 of the 2am game -->
> reading HA events … ESX-09 failed at 02:11. HA restarted 18 VMs across the cluster.

## incident-10-log-2
<!-- Shown: line 2 of the terminal log in incident 10 of the 2am game -->
> reading host status … ESX-09 still down. Cluster at seven hosts, headroom holding.

## incident-10-log-4
<!-- Shown: line 4 of the terminal log in incident 10 of the 2am game -->
V:A host failure, already healed by HA. Raise the hardware case, keep ESX-09 isolated, and answer the ticket with the timeline. 2 reads.

## incident-10-log-5
<!-- Shown: line 5 of the terminal log in incident 10 of the 2am game -->
C:cited · HA and the blast radius|cited · Two realms: consumer and provider

## incident-10-debrief-heading
<!-- Shown: the heading of the debrief of incident 10 of the 2am game -->
What happened at 02:11

## incident-10-debrief
<!-- Shown: Long text. the debrief of incident 10 of the 2am game, after its heading -->
ESX-09 purple-screened and HA did its one job: **18 VMs restarted across the surviving hosts inside three minutes**. Forty users felt the restart; none of them felt the recovery.

**Green now does not answer what happened.** The HA log gave the cause, the host status gave the risk, and the honest reply gave the timeline plus a hardware case number. The wrong move was bringing a crashed host straight back into service.

- cited · HA and the blast radius
- cited · Two realms: consumer and provider
