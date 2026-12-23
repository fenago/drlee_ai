// Free lessons: a masterclass's first module, built like a chapter (visuals, Python that runs
// in the page, a quiz). Each page is public/learn-pages/<slug>.html, built from lessons/<slug>
// (see lessons/README.md). This list feeds /learn and the course pages' "Read module 1 free" link.

export interface Lesson {
  slug: string;
  /** The masterclass this lesson comes from. */
  course: string;
  title: string;
  /** What people type into a search box. */
  searchTitle: string;
  description: string;
  minutes: number;
}

export const lessons: Lesson[] = [
  {
    slug: "vibe-coded-app-no-traffic",
    course: "get-traffic-to-your-app",
    title: "You built the app. Nobody came. Check this first",
    searchTitle: "Vibe-coded app, no traffic? What to check first",
    description: "Your vibe-coded app works and nobody visits. Find out which of four gates is shut, get your first Lighthouse score, and hand your AI the fixes that matter most.",
    minutes: 20,
  },
  {
    slug: "build-an-llm-from-scratch",
    course: "large-language-models",
    title: "How does ChatGPT work? Build a word guesser and train it on your own words",
    searchTitle: "How does ChatGPT work? Build a word guesser",
    description: "Every chatbot plays one game: guess the next word. Build the simplest version that works, train it on your own words, and see where ChatGPT comes from.",
    minutes: 20,
  },
  {
    slug: "what-is-graphrag",
    course: "graphrag",
    title: "What is GraphRAG? Why plain RAG misses the answer",
    searchTitle: "What is GraphRAG? A plain-English example",
    description: "Plain RAG finds pages with the right words and still misses answers that sit between documents. Turn pages into a graph of facts, then walk it to the answer.",
    minutes: 20,
  },
  {
    slug: "ai-agent-vs-chatbot",
    course: "agentic-systems",
    title: "What is an AI agent? The loop that makes it more than a chatbot",
    searchTitle: "What is an AI agent? How it differs from a chatbot",
    description: "A chatbot tells you how to book the table. An agent books it. Step through the loop inside every AI agent, then design a world and watch one plan around it.",
    minutes: 20,
  },
  {
    slug: "should-you-fine-tune",
    course: "make-the-model-yours",
    title: "Fine-tuning vs RAG vs prompting: which does your project need?",
    searchTitle: "Fine-tuning vs RAG vs prompting: which to use",
    description: "Prompt, RAG or fine-tune? Train a tiny model in the page, break it, fix it, then answer five questions to choose for your own project.",
    minutes: 20,
  },
  {
    slug: "run-an-llm-locally",
    course: "private-ai-lab",
    title: "Run a local LLM: Gemma 4 on your own computer, with Ollama",
    searchTitle: "Run a local LLM with Ollama and Gemma 4",
    description: "A whole AI model can live on your computer: no account, no monthly bill, nothing uploaded. Find out which Gemma 4 model fits your memory, then start your first private chat.",
    minutes: 20,
  },
];

export const lessonFor = (course: string) => lessons.find((l) => l.course === course);
