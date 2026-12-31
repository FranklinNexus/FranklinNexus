# Franklin Kong · 孔繁睿

I work on AI inference and build FPGA prototypes. I want to design models and chips together for AI that can keep up with people in real time.

**Open to research collaborations and engineering roles** in model architecture, inference systems and AI hardware. [Email me ↗](mailto:kfr3413745914@gmail.com)

[![2026 GitHub activity snapshot. 1,719 contributions over 218 active days. Open the interactive calendar.](assets/activity-2026.svg)](https://franklinnexus.github.io/FranklinNexus/#activity)

[Explore the 3D calendar ↗](https://franklinnexus.github.io/FranklinNexus/#activity)　·　[Compare 12 K3 runs ↗](https://franklinnexus.github.io/FranklinNexus/#attention)

## How do we build AI for a world that doesn’t take turns?

Three people are sketching on a whiteboard. Someone points and says, “Connect that one to the box on the left.” Their hand moves. “Wait, I meant the other one.”

What should the model remember about the first gesture? Which decisions need to happen on the device? I’d start by measuring how late someone can say “wait” and still stop the wrong edit. Then I’d trace where those milliseconds go.

## Selected experiments

### One query row. Why use a block of sixteen?

On a K3, I changed `BLOCK_M` from 16 to 1 for single-row attention. Median forward call time fell from **51.771 ms to 12.291 ms**. The smaller block won all 12 paired runs.

<details>
<summary><strong>Inspect the timing comparison</strong> · K3 / FP16</summary>

[![Median forward call times for the two block sizes.](assets/k3.svg)](https://franklinnexus.github.io/FranklinNexus/#attention)

I used [RuyiAI Profiler](https://github.com/FranklinNexus/ruyiai-profiler) with one query row per head and a KV length of 4,096. Each measurement covers a full Python forward call after warm-up, including output allocation.

[Compare individual runs ↗](https://franklinnexus.github.io/FranklinNexus/#attention) · [See the original measurements ↗](https://franklinnexus.github.io/ruyiai-profiler-demo/attention/#measure)

</details>

### Which part of a quantized dot product belongs in hardware?

I built an integer dot product in SystemVerilog and kept floating-point scaling in software. On an AX7020 FPGA board, **all 74 test vectors** matched the reference exactly.

<details>
<summary><strong>Follow the data path</strong> · 32 parallel multipliers → one sum</summary>

![32 parallel multipliers feed a five-level adder tree on the FPGA. Software applies the two FP16 scales.](assets/ax7020.svg)

In the `Q4_0 × Q8_0` dot product in `llama.cpp`, each operand shares one scale across 32 values. That means I can sum all 32 integer products in a five-level adder tree before applying either scale.

</details>

## Background

- **[VELOXIS AI · 微路智能](https://www.veloxis-tech.com/)** · NPU compilers
- **Institute of Software, Chinese Academy of Sciences** · RuyiAI inference optimization
- **[SurferGarage · 浪前](https://github.com/SurferGarage)** · Co-founder

If you’re building a model that needs to respond while the world is still changing, [I’d love to hear what breaks first](mailto:kfr3413745914@gmail.com).
