# Franklin Kong · 孔繁睿

I work on AI inference and build FPGA prototypes. I want to design models and chips together for AI that can keep up with people in real time.

**Open to research collaborations and engineering roles** in model architecture, inference systems and AI hardware. [Email me ↗](mailto:kfr3413745914@gmail.com)

## How do we build AI for a world that doesn’t take turns?

Three people are sketching on a whiteboard. Someone points and says, “Connect that one to the box on the left.” Their hand moves. “Wait, I meant the other one.”

What should the model remember about the first gesture? Which decisions need to happen on the device? I’d start by measuring how late someone can say “wait” and still stop the wrong edit. Then I’d trace where those milliseconds go.

## Two experiments in inference and hardware

### One query row. Why use a block of sixteen?

On a K3, I used [RuyiAI Profiler](https://github.com/FranklinNexus/ruyiai-profiler) to compare two block sizes for an FP16 attention kernel. With one query row per head and a KV length of 4,096, changing `BLOCK_M` from 16 to 1 cut the median time per call from **51.771 ms to 12.291 ms**. The smaller block won all 12 paired runs.

![K3 single-row attention. Median call time fell from 51.771 ms to 12.291 ms.](assets/k3.svg)

[Explore the paired measurements ↗](https://franklinnexus.github.io/ruyiai-profiler-demo/attention/)

### Which part of a quantized dot product belongs in hardware?

In the `Q4_0 × Q8_0` dot product in `llama.cpp`, each operand shares one scale across 32 values. That let me keep floating point out of the FPGA. I built 32 parallel multipliers and a five-level adder tree in SystemVerilog, leaving software to apply the two scales to the sum.

![The FPGA computes the integer dot product. Software applies the two FP16 scales.](assets/ax7020.svg)

On an AX7020 board, the integer results matched the reference exactly for **all 74 test vectors**.

## Background

- I work on RuyiAI inference optimization at the Institute of Software, Chinese Academy of Sciences.
- Next, I’m joining [VELOXIS AI · 微路智能](https://www.veloxis-tech.com/) as an NPU compiler intern.
- I study Microelectronic Science and Engineering at Xi’an Jiaotong-Liverpool University. Earlier, I co-founded SurferGarage.

If you’re building a model that needs to respond while the world is still changing, [I’d love to hear what breaks first](mailto:kfr3413745914@gmail.com).
