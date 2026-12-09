export type ExplainerScene = {
  id: string;
  title: string;
  seconds: number;
  narration: string;
};

export const EXPLAINER_SCENES: ExplainerScene[] = [
  {
    id: "gap",
    title: "The missing record",
    seconds: 7,
    narration: "A compliance program needs a record of which sites are in scope, who responded, and who approved.",
  },
  {
    id: "programs",
    title: "Programs and scope",
    seconds: 8,
    narration:
      "Three fictional programs — privacy notice, cookie consent, and accessibility — each keep their own list of in-scope sites.",
  },
  {
    id: "respond",
    title: "The owner responds",
    seconds: 8,
    narration:
      "A site owner attests that the obligation is met, requests a temporary exception with an end date, or requests an exemption. Each response needs a written reason.",
  },
  {
    id: "review",
    title: "Review with a comment",
    seconds: 8,
    narration: "A lead or a reviewer approves or rejects. The comment is required, and the record stores who decided and when.",
  },
  {
    id: "supersede",
    title: "A stalled exception",
    seconds: 7,
    narration:
      "If a blocking exception stalls, the site owner, the privacy contact, or the lead can supersede it by attesting. The old request stays in the history.",
  },
  {
    id: "expire",
    title: "A year later",
    seconds: 7,
    narration:
      "An approval lasts 365 days. Then the status is expired, the item no longer counts as compliant, and someone can attest again. The dashboard keeps the evidence and a score for each department.",
  },
];

export const EXPLAINER_DURATION_SECONDS = EXPLAINER_SCENES.reduce((sum, scene) => sum + scene.seconds, 0);
