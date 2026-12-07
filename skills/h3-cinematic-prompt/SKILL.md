---
name: h3-cinematic-prompt
description: >-
  Write, refine, and troubleshoot cinematic 10-second video generation prompts for MiniMax H3
  (including Ref2VA 6-section English/bilingual prompts, single-take continuous camera choreography,
  last-frame-to-first-frame multi-clip relays, cinematic speed-ramps, megalophobia scale, and
  synchronized soundscapes). Use this skill whenever the user wants to write H3 video prompts,
  design 10-second action/sci-fi/realistic shots, chain multiple clips via extracted last frames,
  fix H3 generation flaws (opening frame-skip, attribute bleeding like unintended tails/glows,
  accidental cuts, static standoffs), or build a continuous short film / 5-second lip-sync
  talking-head prompt TXT from narration audio with H3—even if they just say "写提示词",
  "写对口型提示词", "音频来了", "帮我写下一段视频提示词", "怎么写运镜", "镜头跳帧了怎么改",
  or send audio/reference images/last frames.
  Do not use for still-image Midjourney/Flux prompts or unrelated text copywriting.
---

# H3 Cinematic Prompt Director (`h3-cinematic-prompt`)

Turn rough scene ideas, reference images, or extracted last frames into production-grade, 10-second **MiniMax H3** video prompts that hold character identity, execute complex single-take camera moves without unwanted cuts, and chain seamlessly into multi-minute films.

## Core Design Philosophy (Why These Rules Matter)

H3 is a powerful physics- and motion-aware video model, but it fails in predictable ways when prompts are vague or overcrowded:
- **One continuous shot, one clear job**: Packing 3 separate plot beats or camera cuts into 10 seconds forces H3 to rush, teleport subjects, or hallucinate random angle switches. Give every 10-second clip **one primary physical/dramatic arc** in strictly one continuous take (`strictly one unbroken continuous take with zero cuts`).
- **Protect the first 2–3 seconds**: If you tell H3 a big clash happens at `00:02.000`, it often compresses or skips the wind-up completely (jumping straight from stance to impact at `00:00.500`). Explicit wind-up windows (`strictly no beam collision occurs during the first three seconds`) prevent opening frame-skip.
- **Anchor space and negative traits**: In two-subject scenes (especially symmetric left-vs-right layouts), H3 bleeds visual features across characters (e.g., giving a humanoid mech the monster's tail or glowing fists). Repeating **180-degree axis positions** (left vs. right) and **explicit negative anchors** (`strictly humanoid, bipedal, tailless ... and NO tail`, `unlit dark metallic fists, no fiery glow`) prevents cross-contamination.
- **Describe physics, not adjectives**: Words like "epic" or "cool" do nothing. Describe weight, recoil, water displacement, rain vaporizing off hot metal, air pressure, and how the camera physically reacts (`camera jolts`, `cushions backward with the shockwave`).

---

## Step 1: Director Intake (Confirm Before Writing)

Before drafting a prompt, check what the user has already provided. If key pieces are missing, ask **2–4 concise, plain-language questions** (do not overwhelm the user with a long questionnaire):

1. **Mode & Continuity**: Is this a standalone opening clip (`<Picture 1>` only), or a **last-frame relay** (`[reference generation + keyframe completion]`) continuing from a previous clip's extracted last frame + character reference images (`<Picture 1>`, `<Picture 2>`)?
2. **The One Core Event**: What is the single main action/climax of these 10 seconds? (e.g., pure standoff/charge-up with zero firing, close-quarters combo, beam clash, hyper-speed chase, or whiteout finale.)
3. **Camera & Pacing Intent**: Any preferred angle or rhythm? (e.g., low-angle sweep, 45° diagonal over-the-flank, whip-pan close-ups, worm's-eye megalophobia, or slow-motion-to-hyper-speed Speed-Ramp.)
4. **Carry-over States & Ending Frame**: Any battle damage, weapon changes, or momentum from the previous clip? Where should both subjects end at `00:10.000` so the next clip can cleanly extract the last frame?

If the user is asking to **fix a flawed generation** (e.g., skipped opening, character stood still, weapon clipped into enemy, unwanted cut), diagnose the exact root cause first in 2–3 bullet points, explain the timing/framing fix, then output the revised prompt.

---

## Step 2: Consult Modular References on Demand

Read only the reference files relevant to the current shot so context stays focused:

- **Camera choreography, angles, 180° axis & spatial continuity** → read [`references/camera-and-framing.md`](references/camera-and-framing.md)
- **10-second timeline pacing, anti-skip buffers & cinematic Speed-Ramp** → read [`references/pacing-and-speedramp.md`](references/pacing-and-speedramp.md)
- **Subject definitions, `fully_preserved` vs `partially_preserved`, battle-damage continuity & anti-bleed negative anchors** → read [`references/subject-and-antibleed.md`](references/subject-and-antibleed.md)
- **Synchronized soundscapes, slow-mo audio pitch-shift & silence/dialogue rules** → read [`references/soundscape.md`](references/soundscape.md)
- **15 battle-tested production examples (Clips 1–15, from opening standoff to whiteout finale)** → read [`references/examples.md`](references/examples.md)

---

## Step 3: Output Using the Exact 6-Section Ref2VA Template

Always output the final H3 prompt inside a clean `text` code block using these exact 6 English section headers (add a concise Chinese **卡点速览 / Beat Summary** underneath so the user can verify timing at a glance; only add `integrated_multimodal_description` in Chinese if the user specifically asks for a bilingual version):

```text
subject_definitions:
<Subject 1> is [scale, silhouette, negative anchors if needed, materials, lighting/weapons, battle-damage state] from <Picture 1>.
<Subject 2> is [scale, silhouette, defining features, eyes/energy color, limbs/tail] from <Picture 2>.

summary:
[reference generation + keyframe completion] Ten seconds of [style/genre] in strictly one unbroken continuous take with zero cuts [and key camera/pacing hook]. [2–3 sentences summarizing opening state → core escalation → ending state through the final frame.]

retention_analysis:
<Subject 1> (appears in [Shot 1]): [fully_preserved | partially_preserved] - [exact traits retained from <Picture 1> and opening frame, including negative anchors].
<Subject 2> (appears in [Shot 1]): [fully_preserved | partially_preserved] - [exact traits retained from <Picture 2> and opening frame].
[Optional explicit opening-to-ending anchor sentence: Begin directly from the given last-frame extract: ... Maintain strictly one fluid camera ... through 00:10.000.]

detailed_description:
[Style & physics opener sentence: Gritty, photorealistic IMAX live-action VFX ..., captured in strictly one unbroken continuous take with zero cuts ...]
[Shot 1] 00:00.000–00:10.000. [Start seamlessly from the exact opening frame / inherited momentum ...]
[Break down clear time windows—e.g., 00:00.000–00:02.600, 00:02.600–00:03.200, 00:03.500–00:07.800, 00:07.800–00:10.000—describing both subjects' synchronized physical actions, camera path/speed, environmental interaction, and exact 00:10.000 ending framing.]

overall_soundscape:
[Continuous ambient base] + [time-synced physical/energy impacts matching exact timestamps in detailed_description] + [speed-ramp audio shift if used] + [ending fade/ring]. No dialogue or subtitles.

non_diegetic_music:
N/A
```

### Key Formatting Rules
- **Single-image opening shot (no `<Subject>` split needed)**: You may define `<Picture 1> is the sole reference image and the opening frame...` and omit `[reference generation + keyframe completion]` when generating Clip 1 from a single keyframe.
- **No music by default**: Use `N/A` (or `No music.`) under `non_diegetic_music:` so H3 allocates 100% of its audio budget to realistic physical SFX and sub-bass impacts, unless the user explicitly asks for BGM.
- **Always lock out text/speech**: End `overall_soundscape:` with `No dialogue or subtitles.` unless the scene explicitly contains spoken lines.

---

## Step 4: Pre-Delivery Quality Checklist

Before sending the prompt to the user, silently verify every item below:

1. **Zero-cut enforcement**: Does `summary` AND `detailed_description` both explicitly lock `strictly one unbroken continuous take with zero cuts`?
2. **Axis & separation**: Are `<Subject 1>` (e.g., left) and `<Subject 2>` (e.g., right) consistent with the opening frame? For long-range clashes, is open space explicitly preserved between them so weapons/bodies don't clip?
3. **Anti-bleed & state sync**: Are negative anchors included wherever traits could bleed (e.g., `tailless ... NO tail`, `unlit fists`, `fixed-length greatsword`)? Is battle damage from the previous clip carried over?
4. **No passive bystander**: During wind-ups or charges, are *both* subjects given explicit states (either synchronized active motion or deliberate planted charging—never forgotten)?
5. **Anti-skip & clean ending**: Are major impacts given at least 2.2–3.0s of wind-up? If an ending requires full whiteout or wide standoff, does the climax trigger early enough (e.g., `00:05.800–00:07.800`) to actually complete before `00:10.000`?
6. **Audio-visual timestamp sync**: Do every timestamp and speed shift in `overall_soundscape` match `detailed_description` down to the tenth of a second?
