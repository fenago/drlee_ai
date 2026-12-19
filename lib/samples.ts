// Free sample labs. They live on the `sample-labs` branch, one folder each, and open in GitHub Codespaces.
// The real labs run on CourseLabs.io. To add one: make the folder on that branch, then add its slug here.
const labs: Record<string, string> = {
  "the-making-of-a-mind": "Run a tiny mind for a year in one second, and read what it learned about somebody.",
  "bring-it-to-life": "Watch a small neural network go from a blank stare to drawing a heart.",
  "large-language-models": "Train a tiny language model on your own writing and hear it start to talk.",
  "build-your-own-deepseek": "Hide one sentence in 200 pages and watch a model find it without reading most of them.",
  "reasoning-models": "Take one careless guesser, give it more tries, and watch it go from wrong half the time to almost always right.",
  "frontier-model-architecture": "Give a model one small memory and clock how much faster it answers.",
  "diffusion-models": "Draw a picture, bury it in static, and watch the machine pull it back out.",
  "build-your-own-music-ai": "Build a tiny composer that studies a few tunes, writes its own song and plays it for you.",
  "the-art-of-adaptation": "Teach an old model your business with 24 short examples.",
  "make-the-model-yours": "Measure how little a stock model sounds like you, then fix it.",
  "small-language-models": "Pit a tiny specialist against a bigger know-it-all, and keep score.",
  "model-surgery": "Take layers out of a model one at a time and see which ones nobody misses.",
  "gpu-kernels": "Change nothing but the order you read the numbers, and watch it speed up.",
};
export const sampleLab = (slug: string) => labs[slug];
export const sampleCount = Object.keys(labs).length;
export const sampleUrl = (slug: string) =>
  `https://codespaces.new/fenago/drlee_ai/tree/sample-labs?devcontainer_path=${encodeURIComponent(`.devcontainer/${slug}/devcontainer.json`)}`;
