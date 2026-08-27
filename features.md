# features.md — System Specification & Feature Architecture

## 1. Executive Summary & User Personas

### 1.1 Executive Summary
**Planner OS** is a unified personal productivity operating system designed for web deployment with cloud persistence and multi-device authentication. It bridges micro-execution (daily tasks, skill milestone tracks, academic course repositories) with macro-visibility (weekly and monthly goal completion metrics). The interface uses a fixed navigation rail, a split-pane command center, an interactive node-path skill tree, dedicated course workspaces, and a global ambient scrapbook with one-click task promotion.

### 1.2 User Personas
* **Primary Persona: The Mastery-Driven Student / Builder**
  * *Profile:* An engineering/CS student or developer balancing high-volume coursework with self-directed technical roadmaps and daily execution.
  * *Pain Points:* Fragmentation across task runners, PDF storage drives, and habit trackers; lack of automated roll-ups connecting daily effort to long-term skill progression; task starvation without urgency mechanics.
  * *Expectations:* Fast load times, responsive split-pane dashboard, dynamic progress recalculation, midnight task rollover with crimson red alerts, visual skill trees, and a persistent scratchpad accessible anywhere.

---

## 2. Layout & View Architecture (Visual Wireframe Alignment)

### 2.1 Global App Shell & Navigation Rail
* **Left Navigation Rail (Persistent):**
  * Icon + Label items: `[Home]` (`/home`), `[Academics]` (`/academics`), `[Skills]` (`/skills`).
  * User profile & sync status indicator pinned at the bottom left.
* **Persistent Ambient Scrapbook (Bottom-Right Floating Drawer):**
  * Present across all routes at `z-index: 50`.
  * Collapsible drawer with rich markdown editing, daily-indexed autosave (500ms debounce), and a `Convert to Task` action button on highlighted text or list lines.

### 2.2 Homepage View Layout (`/home`)
* **Left Pane (Telemetry & Goal Roll-ups):**
  * *Top:* Daily Tasks Completion Graph (dynamic radial/donut or weighted progress ring).
  * *Bottom:* Weekly and Monthly Goal progression matrix reflecting rolled-up daily metrics and standalone targets.
* **Right Pane (Execution Engine):**
  * Full-height vertical Daily Task List.
  * Task cards show status flags (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`), time tags, and overdue urgency tags (crimson `#DC2626`).

### 2.3 Academics Workspace Layout (`/academics`)
* **Root View:** Grid/Card stack of enrolled courses with completion stats and quick-add modal.
* **Course Workspace View (`/academics/:courseId`):**
  * Header: Course Code, Title, Target Grade/Milestone.
  * Sub-view 1: Course Deadlines & Goal Checklist.
  * Sub-view 2: Resource Vault (Dropzone supporting PDF, DOCX, ZIP $\le 25\text{MB}$ via pre-signed S3/R2 storage).
  * Sub-view 3: Embedded Markdown Lecture Notes.

### 2.4 Skills Roadmap Matrix Layout (`/skills`)
* **Interactive Skill Path Canvas:**
  * Node-based connected milestone roadmap (visual serpentine/tree pipeline as sketched in `Skills.png`).
  * Nodes represent sequential milestones with visual progress states (Locked, In-Progress, Mastered).
  * Checkpoint completion directly decrements/fulfills linked daily tasks.

---

## 3. Mathematical Aggregation & Business Logic

### 3.1 Daily Completion Score ($P_d$)
The graph dynamically evaluates:
$$P_d = \frac{\sum_{i=1}^{N} W(T_i)}{N} \times 100$$
Where $N = \text{total tasks for active day}$, and the state weight $W(T_i)$ is:
$$W(T_i) = \begin{cases} 
0.0 & \text{if } \text{Status} = \text{NOT\_STARTED} \\
0.5 & \text{if } \text{Status} = \text{IN\_PROGRESS} \\
1.0 & \text{if } \text{Status} = \text{COMPLETED}
\end{cases}$$

### 3.2 Goal Aggregation Engine
* **Metric Goals ($G_{metric}$):** $\text{Progress} = \min\left(100, \frac{\sum \text{Daily Unit Metric}}{\text{Goal Target}} \times 100\right)$
* **Standalone Goals ($G_{standalone}$):** Evaluated strictly on internal milestone checkboxes.

### 3.3 Midnight Rollover Engine
* At `00:00:00` (user local timezone):
  $$\forall T \in \text{Tasks} \mid \text{Date}(T) < \text{Today} \land \text{Status}(T) \neq \text{COMPLETED}$$
  $$T.\text{date} \leftarrow \text{Today}, \quad T.\text{is\_overdue} \leftarrow \text{true}, \quad T.\text{urgency} \leftarrow \text{HIGH}$$
* UI applies crimson background accent (`bg-red-500/10 border-red-500`), moving overdue tasks to the top of the list.

---

## 4. User Stories & Gherkin Acceptance Criteria

### Epic 1: Home Dashboard & Split-Pane Execution
* **US-1.1:** Real-time Graph Recalculation
  * **Given** a user is on `/home` viewing 4 daily tasks with state weights $[1.0, 0.5, 0.0, 0.0]$ ($P_d = 37.5\%$),
  * **When** the user transitions a `NOT_STARTED` task to `COMPLETED` ($+1.0$),
  * **Then** $P_d$ recalculates immediately to $62.5\%$, and the Daily Completion Graph smoothly animates to the new value.
* **US-1.2:** Midnight Task Escalation
  * **Given** a task $T$ left uncompleted at `23:59:59`,
  * **When** midnight passes or the user opens the app the next day,
  * **Then** $T$ appears on the current day's list flagged as overdue with a crimson visual banner.

### Epic 2: Visual Skill Trees & Bidirectional Sync
* **US-2.1:** Node Progression & Daily Task Completion
  * **Given** a Daily Task "Complete 2 Milestones in Rust Tree" linked to skill node $M_1$ and $M_2$,
  * **When** $M_1$ and $M_2$ are marked completed in the visual tree canvas (`/skills`),
  * **Then** the Daily Task status updates automatically to `COMPLETED` and recalculates the Daily Graph.

### Epic 3: Academic Workspaces & Resource Security
* **US-3.1:** 25MB File Upload Enforcement
  * **Given** a user in `/academics/:courseId/resources`,
  * **When** they upload a PDF file of size $24.8\text{MB}$,
  * **Then** the file uploads to object storage and displays an inline preview link.
  * **When** they upload a file of size $25.2\text{MB}$,
  * **Then** the client halts upload immediately and renders an error banner: `"File size exceeds strict 25MB threshold."`

### Epic 4: Persistent Scrapbook & Task Promotion
* **US-4.1:** Global Capture & Task Promotion
  * **Given** the scrapbook drawer is open on any screen,
  * **When** a user enters `"Review Distributed Consensus by 5 PM"` and clicks `Convert to Task`,
  * **Then** a modal opens with the title pre-filled, prompting for Date, Time block, and Priority, creating the task on submission while keeping the note archived.

---

## 5. Finite State Machine (FSM)
[ NOT_STARTED ] ──(Start Timer / In Progress)──> [ IN_PROGRESS ]
│                                                │
│ (Direct Complete)                              │ (Mark Complete)
v                                                v
[ COMPLETED ] <─────────────────────────────────────────+
│
│ (At 00:00:00 if status != COMPLETED)
v
[ ROLLOVER_OVERDUE ] (Urgency: HIGH, Crimson UI) ──> [ IN_PROGRESS / COMPLETED ]

## 6. Edge Cases & Guardrails
1. **Network Disconnection on Scrapbook:** Debounce writes to `localStorage` first; sync to remote API when network reconnects with last-write-wins timestamp validation.
2. **Overdue Task Stacking:** If a task rolls over multiple days, `rollover_count` increments sequentially; items with higher `rollover_count` take higher sort priority.
3. **MIME Whitelist:** Strict binary validation against `application/pdf`, `image/png`, `image/jpeg`, `application/zip`, `text/markdown`.