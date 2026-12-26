# Tamil stroke-order guides

## Scope
Build the Rookie handwriting guide in verified batches:
1. 12 independent vowels (உயிரெழுத்துகள்)
2. 18 consonants (மெய்யெழுத்துகள்)
3. compound letters only after the base letters are reviewed.

## Required asset format
Each letter gets its own SVG guide with:
- the full glyph outline as a pale, non-interactive reference;
- one or more centerline stroke paths inside the glyph;
- a numbered start marker for every stroke;
- arrowheads that follow the actual stroke direction;
- separate path groups so the learner can replay strokes in order;
- no invented generic arrows.

Suggested record shape:
```js
{
  glyph: "அ",
  strokes: [
    { d: "M ...", start: [x, y], end: [x, y] }
  ],
  verifiedAgainst: "source / teacher review",
  status: "verified"
}
```

## Accuracy and review policy
Do not mark a guide as verified unless the start point, direction, stroke count, and joins have been checked against a credible handwriting reference or a Tamil teacher. Font glyph outlines are not stroke-order data. A generic arrow overlay is not acceptable.

## Research references
- Open University, Beginners' Tamil: identifies the 12 vowels and 18 consonants and describes the modern script: https://www.open.edu/openlearn/languages/beginners-tamil-taster-course/content-section-2
- BusyKids, Easy Letter Tracing (அ - ஔ): describes a 12-vowel tracing worksheet with dotted guidelines: https://busykids.in/worksheet/easy-letter-tracing/51
- Suganthi Nadar, Trace and Write worksheet: includes examples of Tamil letter formation with numbered stroke directions: https://suganthinadar.wordpress.com/wp-content/uploads/2013/06/handwriting-practicetamilconsonants.pdf

These sources establish useful learning references, but do not by themselves provide a complete, openly reusable vector stroke-order dataset for all 30 base letters. Recreate original SVG paths and verify them before release.
