import type { IconType } from "react-icons";
import {
  SiClaude,
  SiDocker,
  SiFastapi,
  SiGithubactions,
  SiGooglegemini,
  SiMysql,
  SiPrometheus,
  SiPytest,
  SiPython,
  SiQdrant,
} from "react-icons/si";
import {
  TbChartDots3,
  TbDatabaseSearch,
  TbGavel,
  TbRobot,
  TbScan,
  TbTool,
} from "react-icons/tb";

export const PROFILE = {
  name: "Bharat Patidar",
  email: "mr.bharatpatidar@gmail.com",
  github: "https://github.com/Bharat2514",
  linkedin: "https://www.linkedin.com/in/bharat-patidar-0a9250211",
  resume: "/Bharat_Patidar_Resume.pdf",
  location: "Gurugram, India",
};

export const SECTIONS = [
  { id: "about", label: "about" },
  { id: "experience", label: "experience" },
  { id: "work", label: "work" },
  { id: "stack", label: "stack" },
  { id: "contact", label: "contact" },
];

export const ROLES = ["AI / LLM Engineer", "Agent Builder", "Eval Engineer"];

export const ABOUT =
  "Software Engineer with 2+ years at Ethara.AI working hands-on with large language models and AI agents. I author multi-turn agent workflows, design task environments for tool use and multi-step execution, and build evaluation pipelines for reasoning quality and tool-use correctness. I also build Python and FastAPI backends with grounded, citation-enforced LLM responses and CI regression gates.";

export const METRICS = [
  { value: 2, suffix: "+", decimals: 0, label: "years shipping LLM & agent systems" },
  { value: 0.89, prefix: "0.67 → ", decimals: 2, label: "retrieval Hit@1 on PolyDoc" },
  { value: 3, decimals: 0, label: "languages served: Hindi, English, Hinglish" },
  { value: 8.99, decimals: 2, label: "B.Tech CGPA, Medi-Caps University" },
];

export const SKILLS = [
  {
    key: "build",
    title: "Build",
    description:
      "LLM applications and AI agents: tool calling, multi-step workflows, RAG, and FastAPI backends that turn a model into a reliable production feature.",
    tags: ["Python", "FastAPI", "Claude API", "Gemini API", "Tool Calling", "AI Agents", "RAG", "Qdrant", "SQL / MySQL", "Docker"],
  },
  {
    key: "evaluate",
    title: "Evaluate",
    description:
      "Deterministic evaluation pipelines, gold sets and CI gates that measure reasoning quality, tool-use correctness and retrieval accuracy.",
    tags: ["LLM Evaluation", "RAGAS", "LLM-as-judge", "Gold-set Design", "Ablation Studies", "pytest", "GitHub Actions", "Prometheus"],
  },
];

export const EXPERIENCE = [
  {
    hash: "e7a4c19",
    head: true,
    when: "Feb 2024 → now",
    title: "Software Engineer, AI Systems & Evaluation",
    org: "Ethara.AI",
    body: "Authoring multi-turn agent workflows and golden trajectories for fine-tuning, designing reproducible tool-use task environments, and building deterministic evaluation pipelines that drove pass@k gains on benchmark suites.",
  },
  {
    hash: "3b91f0d",
    head: false,
    when: "2024",
    title: "B.Tech, CGPA 8.99 / 10",
    org: "Medi-Caps University, Indore",
    body: "Graduated with a CGPA of 8.99 / 10. Completed AWS Foundation & Architecture certified training.",
  },
];

export type Project = {
  name: string;
  image: string;
  category: string;
  detail: string;
  tools: string[];
  repo?: string;
  nda?: boolean;
};

export const PROJECTS: Project[] = [
  {
    name: "PolyDoc",
    image: "/images/projects/polydoc.jpg",
    category: "Multilingual RAG assistant",
    detail:
      "Answers in Hindi, English and Hinglish with citation-enforced responses and a CI eval gate. Retrieval Hit@1 raised from 0.67 to 0.89.",
    tools: ["Python", "FastAPI", "Qdrant", "Gemini", "Claude", "Docker", "pytest"],
    repo: "https://github.com/Bharat2514/MultiLingual_RAG_Model",
  },
  {
    name: "Agent Evaluation Pipelines",
    image: "/images/projects/agent-evaluation.jpg",
    category: "Ethara.AI",
    detail:
      "Rubric schemas, metadata contracts and automated validation that score reasoning quality, tool-use correctness and task completion.",
    tools: ["Rubrics", "LLM-as-judge", "Validation", "Python"],
    nda: true,
  },
  {
    name: "Agent Trajectories & Task Environments",
    image: "/images/projects/agent-trajectories.jpg",
    category: "Ethara.AI",
    detail:
      "Multi-turn agent workflows and golden trajectories for fine-tuning, plus reproducible environments for agent-tool interaction.",
    tools: ["AI Agents", "Tool Calling", "Fine-tuning data"],
    nda: true,
  },
];

export type Tech = { name: string; icon: IconType; color: string };

export const STACK: { key: string; label: string; size: number; duration: number; items: Tech[] }[] = [
  {
    key: "llm_agents",
    label: "LLMs & Agents",
    size: 0.4,
    duration: 40,
    items: [
      { name: "Claude", icon: SiClaude, color: "#d97757" },
      { name: "Gemini", icon: SiGooglegemini, color: "#9db4ff" },
      { name: "AI Agents", icon: TbRobot, color: "#c2a4ff" },
      { name: "Tool Calling", icon: TbTool, color: "#f0b35b" },
    ],
  },
  {
    key: "backend_retrieval",
    label: "Backend & Retrieval",
    size: 0.68,
    duration: 60,
    items: [
      { name: "Python", icon: SiPython, color: "#5a9fd4" },
      { name: "FastAPI", icon: SiFastapi, color: "#00b39b" },
      { name: "RAG", icon: TbDatabaseSearch, color: "#7ff3ff" },
      { name: "Qdrant", icon: SiQdrant, color: "#ff4d73" },
      { name: "MySQL", icon: SiMysql, color: "#4fa3c7" },
      { name: "Docker", icon: SiDocker, color: "#2f8cff" },
    ],
  },
  {
    key: "evaluation_reliability",
    label: "Evaluation & Reliability",
    size: 0.96,
    duration: 85,
    items: [
      { name: "pytest", icon: SiPytest, color: "#8bc34a" },
      { name: "RAGAS", icon: TbChartDots3, color: "#f5c542" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "#4b9dff" },
      { name: "LLM-as-judge", icon: TbGavel, color: "#e98cff" },
      { name: "Prometheus", icon: SiPrometheus, color: "#ff6a3d" },
      { name: "Tesseract OCR", icon: TbScan, color: "#7fd1c7" },
    ],
  },
];

// Lines streamed by the hero console, modelled on a real agent + eval run.
export const TRACE = [
  { kind: "user", text: "user: Which clause covers early termination? (Hinglish)" },
  { kind: "plan", text: "plan → detect_lang · retrieve · answer · verify" },
  { kind: "tool", text: "tool_call qdrant.search(k=5, lang=\"hi-en\")" },
  { kind: "ok", text: "  ↳ 5 chunks · top score 0.91 · 38 ms" },
  { kind: "tool", text: "tool_call llm.answer(cite=true)" },
  { kind: "ok", text: "  ↳ answer grounded in [doc_12 §4.2]" },
  { kind: "eval", text: "eval faithfulness 0.96 · citation_ok ✓ · hit@1 ✓" },
  { kind: "done", text: "gate PASSED · shipped to main" },
];
