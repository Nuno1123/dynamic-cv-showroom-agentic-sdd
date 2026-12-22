# 🚀 Nuno Monteiro — Dynamic Developer CV & Showcase

Interactive professional portfolio built with **Next.js, TypeScript, and Tailwind CSS**, designed to showcase my experience, technical skills, and career path.

The project uses **Spec-Driven Development (SDD)** to separate requirements, architecture decisions, and interface specifications from code implementation.

It is also a practical experiment in **AI-Assisted Software Engineering**, exploring custom agents, context management, and structured workflows with Kiro.

---

## 🎯 Project Goals

* Create a modern, responsive, and interactive portfolio.
* Present my career path and skills clearly.
* Apply frontend architecture principles and TypeScript development best practices.
* Use specifications as the source of truth during implementation.
* Explore specialized AI agents for planning, development, and review.
* Reduce context duplication and improve the consistency of AI-generated changes.
* Document technical decisions and the development process.

---

## 🛠️ Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js — App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide |
| AI-Assisted Development | Kiro CLI |
| Development Environment | Visual Studio Code |
| Version Control | Git and GitHub |
| Planned Deployment | Vercel |

---

## 🧠 Spec-Driven Development (SDD)

The project organizes context and technical decisions in Markdown files inside the `.kiro/` folder.

The specifications guide development and help maintain consistency across different tasks and agents.

### Project Documentation `.kiro/specs`

* `portfolio-context.md` — project context and professional information used in the portfolio.
* `technical-architecture.md` — technical architecture, technologies, constraints, and implementation rules.
* `ui-specification.md` — visual specification, components, and interface behavior.

### Steering

The `.kiro/steering/` folder contains cross-cutting project guidelines:

* `product.md` — goals, users, and product scope.
* `tech.md` — technologies and technical conventions.
* `design.md` — visual principles and interface rules.

These guidelines complement the specifications and help agents make coherent decisions.

---

## 🤖 Custom Agents

Custom agents are defined in `.kiro/agents/` and used via Kiro CLI.

| Agent | Responsibility |
| --- | --- |
| `planner` | Analyze requirements, plan tasks, and define the implementation sequence. |
| `ui-developer` | Implement visual components, layouts, animations, and responsive behavior. |
| `implementer` | Develop features and integrate project components. |
| `reviewer` | Review changes, identify issues, and verify compliance with requirements. |

### Usage Examples

List available agents:

```bash
kiro-cli agent list

```

Start a session with an agent:

```bash
kiro-cli --agent planner
kiro-cli --agent ui-developer
kiro-cli --agent implementer
kiro-cli --agent reviewer

```

### Workflow

1. **Plan:** analyze the task and define acceptance criteria.
2. **Implement:** develop the feature with the appropriate agent.
3. **Review:** check quality, accessibility, consistency, and potential regressions.
4. **Validate:** run available tests and checks.
5. **Document:** update specifications when project decisions change.

Agents are specialized tools to support development; changes must be reviewed before being merged.

---

## 🎨 Interface Concept

The visual experience follows a minimalist, dark approach, focusing on readability and presenting the career path.

Elements planned in the specification:

* Sidebar with expandable sections.
* Skills, education, languages, and personal interests.
* Professional profile presentation.
* Work experience slider.
* Timeline synchronized with experiences.
* Subtle entrance and transition animations.
* Consistent visual identity across components.
* Mobile responsiveness.

The final behavior and scope of the interface will be validated during implementation.

---

## 📁 Project Structure

```text
numodev/
├── .kiro/
│   ├── agents/
│   │   ├── planner.json
│   │   ├── ui-developer.json
│   │   ├── implementer.json
│   │   └── reviewer.json
│   ├── specs/
│   │   ├── portfolio-context.md
│   │   ├── technical-architecture.md
│   │   ├── ui-specification.md
│   │   └── portfolio-v1/
│   │       ├── requirements.md
│   │       ├── design.md
│   │       └── tasks.md
│   ├── steering/
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── design.md
│   └── config.json
├── .vscode/
│   └── settings.json
├── README.md
└── ...

```

The structure above represents the project's configuration and documentation layout. Next.js application directories will be added as implementation evolves.

---

## 💻 Running Locally

### Prerequisites

* Node.js in a version compatible with the Next.js version used.
* npm.
* Git.
* Kiro CLI, if you wish to use the custom agents.

### Installation

Clone the repository:

```bash
git clone <https://github.com/Nuno1123/numodev>

```

Enter the project folder:

```bash
cd numodev

```

Install dependencies:

```bash
npm install

```

Start the development server:

```bash
npm run dev

```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> The commands assume the Next.js project and its `package.json` are already initialized.

---

## 🔍 Validation & Quality

Before merging changes, check the scripts defined in `package.json`.

When available, run:

```bash
npm run lint
npx tsc --noEmit
npm run build

```

These checks help identify linting, typing, and build issues. Validation should be adapted to the scripts actually configured in the project.

---

## 🚀 Deploy

The goal is to deploy the portfolio via Vercel, integrated with GitHub to streamline future updates.

The final deployment configuration will be documented after validating the application and publishing strategy.

---

## 📌 Project Status

The project is being developed incrementally, focusing on preparing the architecture, defining the interface, and establishing an AI-agent-assisted workflow.

Features described as planned will only be considered complete once implemented and validated.

---

## 👤 Author

**Nuno Monteiro**

Professional portfolio and experimental project dedicated to frontend development, software architecture, and AI-Assisted Engineering.