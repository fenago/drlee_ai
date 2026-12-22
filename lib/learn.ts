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
    slug: "build-an-llm-from-scratch",
    course: "large-language-models",
    title: "How ChatGPT works: build a word guesser and train it on your own words",
    searchTitle: "How to build an LLM from scratch: the first step",
    description: "Every chatbot plays one game: guess the next word. Build the simplest version that works, train it on your own words, and see where ChatGPT comes from.",
    minutes: 20,
  },
  {
    slug: "what-is-graphrag",
    course: "graphrag",
    title: "Why plain search misses the answer, and what GraphRAG does about it",
    searchTitle: "What is GraphRAG? A plain-English example",
    description: "Search finds pages with the right words and still misses answers that sit between documents. See GraphRAG's idea in a 30-line example you can run.",
    minutes: 20,
  },
  {
    slug: "ai-agent-vs-chatbot",
    course: "agentic-systems",
    title: "Chatbot or agent? The loop that makes the difference",
    searchTitle: "AI agent vs chatbot: what's the difference?",
    description: "A chatbot tells you how to book the table. An agent books it. See the four-step loop inside every AI agent, in a short program you can run.",
    minutes: 20,
  },
  {
    slug: "should-you-fine-tune",
    course: "the-art-of-adaptation",
    title: "Should you fine-tune a model? Five questions before you rent a GPU",
    searchTitle: "Should I fine-tune an LLM? A five-question test",
    description: "Many people training models needed a better prompt, not a better model. Answer five questions to find out whether fine-tuning is worth your weekend.",
    minutes: 20,
  },
  {
    slug: "run-an-llm-locally",
    course: "private-ai-lab",
    title: "Run a private ChatGPT on your own computer",
    searchTitle: "How to run an LLM locally, privately and free",
    description: "A whole AI model can live on your computer: no account, no monthly bill, nothing uploaded. Why you'd want one and how to have your first private conversation.",
    minutes: 20,
  },
];

export const lessonFor = (course: string) => lessons.find((l) => l.course === course);
