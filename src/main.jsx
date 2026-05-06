import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrainCircuit, CheckCircle2, ChevronRight, Cpu, DatabaseZap, GitBranch, Layers3, MessageSquare, Network, RotateCcw, Sparkles, TerminalSquare, Workflow, Zap } from 'lucide-react';
import './styles.css';

const sourceUrl = 'https://wisgate.ai/zh/blogs/hermes-agent-complete-guide-to-the-self-improving-ai-2026?utm_source=chatgpt.com';

const vocab = [
  { term: 'Self-improving agent', def: 'An agent system whose behavior changes over time by storing context, reflecting on repeated work, and reusing learned patterns.', intuition: 'Do not ask only “can it answer?” Ask “does it get better after repeated use?”', analogy: 'Like a trading journal that changes your future playbook, not just a notebook of old trades.' },
  { term: 'Session memory', def: 'Temporary working context for the current conversation or task.', intuition: 'The scratchpad that keeps this task coherent, then fades.', analogy: 'Whiteboard notes during one meeting.' },
  { term: 'Persistent memory', def: 'Durable information that carries across sessions, such as preferences, stable project facts, and recurring context.', intuition: 'The agent should not make you re-teach stable facts every day.', analogy: 'Your CRM or long-term project notes.' },
  { term: 'Skill memory', def: 'Reusable procedures, methods, templates, and learned behaviors that can be applied to future similar tasks.', intuition: 'Experience becomes capability, not just remembered facts.', analogy: 'A playbook that improves after each campaign.' },
  { term: 'Do → Learn → Improve loop', def: 'The operational improvement cycle: execute tasks, observe patterns, then update behavior.', intuition: 'Self-improvement needs work samples before reflection.', analogy: 'Ship, review, update the operating procedure.' },
  { term: '15-task cadence', def: 'The guide describes improvement as running every 15 tasks, balancing responsiveness with stability.', intuition: 'Enough examples to see a pattern; not so fast that noise becomes policy.', analogy: 'Reviewing a batch of trades instead of changing rules after every trade.' },
  { term: 'Terminal backend', def: 'The execution environment where the agent can run commands: local, Docker, SSH, Daytona, Singularity, Modal.', intuition: 'Where the work happens is a product decision.', analogy: 'Choosing local laptop, container, server, or cloud runner.' },
  { term: 'Messaging surface', def: 'The channel where people interact with Hermes: Telegram, Discord, Slack, WhatsApp, Signal, CLI.', intuition: 'Adoption follows where the user already works.', analogy: 'Putting the assistant inside Slack instead of asking people to open a separate app.' },
  { term: 'OpenAI-compatible endpoint', def: 'A model API surface that lets Hermes route to many models without changing agent logic.', intuition: 'Keep orchestration stable while swapping the model layer.', analogy: 'A universal adapter for different engines.' },
  { term: 'WisGate endpoint layer', def: 'The article frames WisGate as one OpenAI-compatible endpoint option with 100+ models behind one API key.', intuition: 'The endpoint is the model-routing slot, not the agent itself.', analogy: 'A brokerage account that gives access to many markets through one login.' },
];

const modules = [
  { id: 'thesis', title: 'Core thesis', icon: BrainCircuit, summary: 'Hermes is not just a chat interface. It is designed as an agent that grows with you through memory, reflection, and adaptation.', prompts: ['What would make an AI feel less stateless?', 'Which of your repeated tasks would benefit from continuity?'] },
  { id: 'memory', title: 'Three memory layers', icon: Layers3, summary: 'Session memory keeps the active task coherent; persistent memory carries durable context; skill memory stores reusable methods.', prompts: ['What belongs in session only?', 'What should persist?', 'What should become a skill?'] },
  { id: 'loop', title: 'Self-improving loop', icon: Workflow, summary: 'The guide describes a do → learn → improve cycle every 15 tasks, giving the system enough examples before updating behavior.', prompts: ['Why not update after every single task?', 'What signals should trigger a skill update?'] },
  { id: 'runtime', title: 'Execution backends', icon: TerminalSquare, summary: 'Local, Docker, SSH, Daytona, Singularity, and Modal let the same agent concept fit different runtime realities.', prompts: ['Which backend fits personal use?', 'Which backend fits team or cloud work?'] },
  { id: 'surface', title: 'Messaging platforms', icon: MessageSquare, summary: 'Telegram, Discord, Slack, WhatsApp, Signal, and CLI make Hermes reachable through work channels people already use.', prompts: ['Which channel makes usage habitual?', 'How does channel choice change agent behavior?'] },
  { id: 'models', title: 'Model routing', icon: Network, summary: 'OpenAI-compatible endpoints decouple Hermes from one model provider; WisGate is presented as one endpoint option.', prompts: ['What should stay stable when the model changes?', 'Which tasks need different model profiles?'] },
];

const backends = [
  ['Local', 'Fastest evaluation path; direct control and easy debugging.'],
  ['Docker', 'Repeatable, isolated runtime for portable team workflows.'],
  ['SSH', 'Runs where remote operational work already lives.'],
  ['Daytona', 'Cloud/dev environment fit for standardized workspaces.'],
  ['Singularity', 'Specialized or high-performance environments.'],
  ['Modal', 'Serverless/remote compute for automation at scale.'],
];

const platforms = [
  ['Telegram', 'Mobile-friendly personal assistant channel.'],
  ['Discord', 'Shared community or project-server interaction.'],
  ['Slack', 'Team workflow and internal operations surface.'],
  ['WhatsApp', 'Low-friction mobile-first exchanges.'],
  ['Signal', 'Privacy-conscious message interaction.'],
  ['CLI', 'Direct technical control and scripting.'],
];

const quiz = [
  { q: 'Which memory layer should store reusable procedures learned from repeated tasks?', options: ['Session memory', 'Persistent memory', 'Skill memory', 'Endpoint memory'], answer: 2, why: 'Skill memory stores reusable methods, templates, and learned behaviors.' },
  { q: 'Why does the 15-task cadence matter?', options: ['It makes every action permanent', 'It balances learning signal with stability', 'It disables memory until task 15', 'It only applies to model routing'], answer: 1, why: 'The cadence gives enough examples for reflection without overreacting to noise.' },
  { q: 'What does OpenAI-compatible endpoint support mainly enable?', options: ['A fixed model forever', 'Changing model providers while keeping agent logic stable', 'Only local execution', 'Only Slack integration'], answer: 1, why: 'Endpoint compatibility decouples orchestration from the underlying model provider.' },
  { q: 'Which backend is most directly tied to remote server workflows?', options: ['SSH', 'Signal', 'WhatsApp', 'Skill memory'], answer: 0, why: 'SSH lets the agent operate in remote machines where work already happens.' },
  { q: 'What is the danger of a purely stateless AI tool?', options: ['It remembers too much', 'You repeat preferences and setup every time', 'It cannot use a terminal', 'It must use Docker'], answer: 1, why: 'The article contrasts Hermes with tools that treat every task as isolated.' },
  { q: 'Where does WisGate fit in the article’s Hermes workflow?', options: ['A terminal backend', 'A messaging platform', 'An OpenAI-compatible endpoint option', 'A memory layer'], answer: 2, why: 'WisGate is framed as an endpoint layer that can supply many models behind one API key.' },
];

const scenarioPrompts = [
  'You corrected Hermes three times about your preferred market-snapshot format. Which memory layer should update, and what should become a skill?',
  'A team wants Hermes in Slack but execution on remote staging servers. Which messaging surface and backend fit?',
  'You want to test Claude, GPT, and Gemini-style models without changing the agent logic. Which architectural slot are you changing?',
  'A task failed because a command path was wrong. Should that become session context, persistent memory, or skill memory? Explain the boundary.',
];

function Pill({ children, tone = '' }) { return <span className={`pill ${tone}`}>{children}</span>; }

function Flashcards() {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = vocab[i];
  return <section className="panel flashcards" id="flashcards">
    <div className="section-head"><Pill>Vocabulary → intuition</Pill><h2>Flashcards that force the concept boundary</h2></div>
    <button className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
      {!flipped ? <><span>Term {i+1}/{vocab.length}</span><h3>{card.term}</h3><p>Tap to reveal definition, intuition, and analogy.</p></> : <><span>Definition</span><h3>{card.def}</h3><p><strong>Intuition:</strong> {card.intuition}</p><p><strong>Analogy:</strong> {card.analogy}</p></>}
    </button>
    <div className="row-actions"><button onClick={() => { setI((i + vocab.length - 1) % vocab.length); setFlipped(false); }}>Previous</button><button onClick={() => { setI((i + 1) % vocab.length); setFlipped(false); }}>Next card <ChevronRight size={16}/></button></div>
  </section>;
}

function LoopSimulator() {
  const [tasks, setTasks] = useState(0);
  const cycle = Math.floor(tasks / 15);
  const progress = tasks % 15;
  return <section className="panel loop" id="loop">
    <div className="section-head"><Pill tone="green">Do → Learn → Improve</Pill><h2>Feel the 15-task cadence</h2><p>Click completed tasks. Watch how execution samples accumulate before the system earns a behavior update.</p></div>
    <div className="loop-grid">
      <div className="counter"><span>{tasks}</span><p>tasks completed</p></div>
      <div className="progress"><div style={{width: `${(progress/15)*100}%`}} /><span>{progress}/15 to next improvement</span></div>
      <div className="counter"><span>{cycle}</span><p>improvement cycles</p></div>
    </div>
    <div className="row-actions"><button onClick={() => setTasks(tasks + 1)}><Zap size={16}/> Complete task</button><button onClick={() => setTasks(0)}><RotateCcw size={16}/> Reset</button></div>
    <div className="loop-explain"><div><strong>Do</strong><p>Execute real work and create observations.</p></div><div><strong>Learn</strong><p>Reflect on what worked, failed, or repeated.</p></div><div><strong>Improve</strong><p>Turn durable patterns into memory or skill.</p></div></div>
  </section>;
}

function Quiz() {
  const [answers, setAnswers] = useState({});
  const score = Object.entries(answers).filter(([idx, val]) => quiz[Number(idx)].answer === val).length;
  return <section className="panel quiz" id="quiz">
    <div className="section-head"><Pill tone="blue">Active recall</Pill><h2>Quiz: can you reason with the architecture?</h2><p>Pick answers, then read why. The goal is not trivia; it is choosing the right layer.</p></div>
    <div className="score"><CheckCircle2 size={18}/> Score: {score}/{quiz.length}</div>
    <div className="quiz-list">{quiz.map((item, idx) => <div className="question" key={item.q}><h3>{idx+1}. {item.q}</h3><div className="options">{item.options.map((opt, oi) => <button key={opt} className={answers[idx] === oi ? (oi === item.answer ? 'correct' : 'wrong') : ''} onClick={() => setAnswers({...answers, [idx]: oi})}>{opt}</button>)}</div>{answers[idx] !== undefined && <p className="why">{item.why}</p>}</div>)}</div>
  </section>;
}

function ScenarioLab() {
  const [prompt, setPrompt] = useState(scenarioPrompts[0]);
  const [note, setNote] = useState('');
  return <section className="panel scenario" id="scenario">
    <div className="section-head"><Pill tone="purple">Practice lab</Pill><h2>Scenario thinking block</h2><p>Write your answer before looking back at the vocabulary. This is where concepts become usable.</p></div>
    <div className="scenario-card"><h3>{prompt}</h3><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Answer in this shape: layer → reason → boundary → example..." /><div className="row-actions"><button onClick={() => setPrompt(scenarioPrompts[Math.floor(Math.random()*scenarioPrompts.length)])}>Random scenario</button><button onClick={() => setNote('')}>Clear answer</button></div></div>
  </section>;
}

function App() {
  const [active, setActive] = useState('memory');
  const selected = modules.find(m => m.id === active) || modules[1];
  const ActiveIcon = selected.icon;
  const [backend, setBackend] = useState(backends[0]);
  const [platform, setPlatform] = useState(platforms[2]);

  return <main>
    <header className="hero">
      <Pill><Sparkles size={15}/> Interactive guide from article concepts</Pill>
      <h1>Hermes Agent Learning Lab</h1>
      <p>Turn the WisGate Hermes Agent guide into active recall: vocabulary, memory layers, self-improvement loops, backend choices, messaging surfaces, model routing, flashcards, quizzes, and scenario practice.</p>
      <div className="hero-actions"><a href="#lab">Start learning</a><a href={sourceUrl} target="_blank" rel="noreferrer">Source article</a></div>
    </header>

    <section className="metrics"><div><strong>3</strong><span>memory layers</span></div><div><strong>15</strong><span>task improvement cadence</span></div><div><strong>6 + 6</strong><span>backends + messaging surfaces</span></div><div><strong>200+</strong><span>endpoint-compatible models</span></div></section>

    <section className="panel concept-lab" id="lab">
      <div className="section-head"><Pill tone="green">Concept map</Pill><h2>Pick a concept, then ask the right questions</h2></div>
      <div className="module-tabs">{modules.map(m => <button key={m.id} className={active === m.id ? 'active' : ''} onClick={() => setActive(m.id)}><m.icon size={17}/>{m.title}</button>)}</div>
      <div className="active-module"><div className="big-icon"><ActiveIcon size={38}/></div><div><h3>{selected.title}</h3><p>{selected.summary}</p><ul>{selected.prompts.map(p => <li key={p}>{p}</li>)}</ul></div></div>
    </section>

    <section className="grid-2">
      <section className="panel chooser"><div className="section-head"><Pill>Backend selector</Pill><h2>Where should Hermes execute?</h2></div><div className="chips">{backends.map(b => <button key={b[0]} className={backend[0]===b[0]?'active':''} onClick={()=>setBackend(b)}>{b[0]}</button>)}</div><div className="choice"><TerminalSquare/><h3>{backend[0]}</h3><p>{backend[1]}</p></div></section>
      <section className="panel chooser"><div className="section-head"><Pill>Messaging selector</Pill><h2>Where should Hermes live?</h2></div><div className="chips">{platforms.map(p => <button key={p[0]} className={platform[0]===p[0]?'active':''} onClick={()=>setPlatform(p)}>{p[0]}</button>)}</div><div className="choice"><MessageSquare/><h3>{platform[0]}</h3><p>{platform[1]}</p></div></section>
    </section>

    <Flashcards />
    <LoopSimulator />
    <Quiz />
    <ScenarioLab />

    <section className="panel synthesis"><div className="section-head"><Pill tone="blue">Synthesis</Pill><h2>The one-sentence mental model</h2></div><p>Hermes Agent is best understood as an agent operating system that separates temporary context, durable facts, and reusable skills, then periodically turns repeated work into better future behavior.</p><div className="formula"><DatabaseZap/> Memory + Feedback + Adaptation → Compounding AI collaborator</div></section>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
