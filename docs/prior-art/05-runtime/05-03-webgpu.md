# Chapter 3: WebGPU and parallel work

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A graphics processor (GPU) is a chip with thousands of small arithmetic units that all run the same program on different data at the same moment. It was built to colour pixels, and it turned out to be just as good at any job that can be cut into many independent pieces. A Monte Carlo schedule forecast is that kind of job: run the schedule ten thousand times, each time with its own random durations, and nothing in one run depends on another.

WebGPU is the web's interface to the GPU. It replaces WebGL, which was designed for drawing, with an interface designed for both drawing and general computation. A program that does general computation on a GPU is called a compute shader. You give the GPU some buffers of numbers, a small program, and a count of how many copies to run; it runs them all, in groups, and you read the answers back.

## 2. Where it came from

**The method.** Monte Carlo simulation as a named method comes from the work of Stanislaw Ulam, John von Neumann and Nicholas Metropolis at Los Alamos in the 1940s; Metropolis and Ulam published The Monte Carlo method in 1949, and Metropolis and colleagues published the first Markov-chain Monte Carlo algorithm in 1953. These were run on the ENIAC and its successors, one sample after another. The early machines had no parallelism to use; the idea of independent samples was there from the start.

**The hardware.** Programmable graphics chips became usable for general computing in the mid-2000s, and NVIDIA's CUDA (2007) made it routine. Financial firms were among the first to move Monte Carlo pricing to GPUs, because it parallelizes so well. Libraries such as cuRAND appeared to give GPU programs random numbers (Section 3).

**The web interface.** WebGPU is specified by the W3C's GPU for the Web Working Group, with the shading language WGSL specified alongside it. Browsers implement it on top of the operating system's own GPU interfaces (Direct3D 12, Metal, Vulkan). As of the search we ran on 07DEC2026, the specification was published as a Candidate Recommendation Draft (the working group's regularly updated draft stage), with dated drafts through at least 23JUN2026; a search found no Candidate Recommendation Snapshot, so the stage should be checked at w3.org/TR/webgpu/ before it is quoted. Browser support has grown since 2023 and was described in the project's own decision 48 as including iOS 26 and later on the iPhone (web.dev lists Chrome and Edge 144, Firefox 141 on Windows and Safari 26 as shipping it), with an edge of browsers without it (older Android phones, some Linux and Firefox setups, locked-down machines).

## 3. How it works

A compute shader is written in WGSL. In outline:

```
@group(0) @binding(0) var<storage, read>       network : array<f32>;
@group(0) @binding(1) var<storage, read_write> finishes : array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id : vec3<u32>) {
  let run = id.x;                     // this thread's iteration number
  // draw this run's durations, walk the network, write one finish
  finishes[run] = ...;
}
```

The host code asks the browser for an adapter and a device, copies the network into a buffer, dispatches enough workgroups to cover all the iterations, and maps the results buffer back to read it. Three costs matter: setting up (compiling the pipeline), moving data, and the work itself. For a small job the first two dominate, and the CPU wins.

**Random numbers on a GPU.** A conventional random number generator (Chapter 4) has a state that each draw changes, so draws come one after another. That cannot be shared by ten thousand threads running at once. One answer is to give each thread its own stream, with a different seed; but then the answer depends on how the work was cut up, and it takes care to avoid streams that overlap. The other answer is a counter-based generator: a function that takes a key and a counter and returns a random number, with no state at all. John Salmon, Mark Moraes, Ron Dror and David Shaw (D. E. Shaw Research) introduced this family at the SC11 supercomputing conference in November 2011 in Parallel random numbers: as easy as 1, 2, 3. They gave three generators, ARS (built on AES hardware), Threefry (derived from the Threefish cipher) and Philox (a fast multiply-based design), reported that they passed the standard BigCrush tests, and reported that Philox was the fastest of the three on GPUs. The paper won the best paper award at SC11 (as reported in a search result). That cuRAND and TensorFlow include Philox is as we remember it, unchecked. The point for us: draw number k of run r is a pure function of (seed, r, k), so every thread can compute its own, in any order, on any device, and get the same answer.

## 4. What it got right, and where it falls short

**Right.** WebGPU is the first web interface that makes general GPU computing a normal, safe, cross-platform thing. It has a proper compute stage, storage buffers, and a shading language designed for the web, and it is gated by the browser's security model. For the right job the gain is large: one run of our benchmark did 10,000 iterations over 50,000 constraints in about a second on a phone (Section 5).

**Falls short.**
- Precision. WGSL has 32-bit floats (and optionally 16-bit); it has no 64-bit float. JavaScript's numbers are 64-bit. A GPU result must be checked against the processor's, and dates and money must not be computed there.
- Availability. It is not everywhere, and it can be turned off.
- Overheads. Setting up and reading back can cost more than a small job saves.
- Timing and thermal limits. A phone slows a hot chip, and a hidden tab is throttled. The first number is not the steady one.
- Software fallbacks. Where there is no hardware GPU, a browser can still offer WebGPU in software (a CPU pretending to be a GPU). It works, and it is slow, and any timing taken there says nothing about a device.

## 5. What TaskIAP took, changed or left alone

We say first what is used and what is only assumed, because the project's own notes run ahead of its code.

**What is decided.** Decision 48 (01DEC2026, the owner's direction): TaskIAP assumes every browser has WebGPU. Work shaped for a GPU (Full Monte Carlo (FMC) runs, sensitivity sweeps, narrowing clash candidates, point clouds) runs there, one body each, with no fallback; WebAssembly SIMD is used where it is the better tool on its own merits. The alternative of a fallback for every GPU kernel, with bit-identical results demanded of both, was rejected. The known edge is stated in the decision: a browser without WebGPU cannot run those parts.

**What is built.** We searched the code (`engine/`, `workspace/`, `2/`, `pulse/`, `perf/`) for `navigator.gpu`. The only uses are in the performance code: `perf/fmc-scale.js` (the Monte Carlo at scale, one thread per iteration, checked against JavaScript) and a capability probe in `perf/perf-worker.js`; Xtrůd's page (`parametricIDE/app.js`, line 947) reads the adapter's name for display. The shipped forecast, `engine/fmc.js`, runs on the processor in a pool of workers (`engine/fmc-pool.js`, sized to the machine's cores less one, up to 8, and up to 2 on a phone, decision 20), and PATH's Sprout forecast runs in Wasm (Chapter 2). Decision 20 says a GPU engine can stand in later behind the same `batch` call. So at the time of writing, WebGPU is assumed for the future and measured in a benchmark; no app in the shipped product depends on it. If a reader sees the architecture notes say GPU work runs there, this is the check to make.

**What we measured.** From the field note Measured on My Phone (03DEC2026, iOS 26 Safari, the owner's iPhone): a made-up network of 50,000 constraints and about 98,000 links, 1.4 MB as typed arrays; 10,000 iterations on the phone's GPU, run from a worker, took about 0.98 s. The first run spent 0.27 s setting up; later runs 2 ms of setup, because Safari keeps the compiled program. The note says the same work in plain JavaScript would take about 6.9 s (the page times JavaScript for at most 200 iterations or 1 s and scales; so this is an estimate, not a full run). The GPU's answers matched JavaScript's to 0.0005 working days. We could not find a published run time for any commercial scheduler's Monte Carlo to compare with, and say so; the page is a public benchmark anyone can run on their own device.

**The software caveat.** The cloud machine this project is built on has Chromium with only software WebGPU, and iPhone Safari there is only emulated. CLAUDE.md therefore requires saying so whenever numbers are reported. Numbers from that machine are for comparing one run with another, not for what a phone feels. Chapter 11 returns to this.

**Same answer for the same inputs.** Decision 15 (01DEC2026) is the reason GPU, workers and a single thread can agree: no draw comes from a running stream; each is a hash of (the model's seed, the record's id, the run, what is drawn). `engine/fmc.js` computes it with the 32-bit finalizer of MurmurHash3 (Austin Appleby, placed in the public domain) applied in turn to each of the four inputs. That is the counter-based idea in a simpler form than Philox. We have not tested it against BigCrush, nor claimed to; the draws are triangular and few per activity, and the property we need is repeatability and independence of order, which hashing gives. The benchmark's GPU kernel uses the same function, and the check that it equals the JavaScript values is part of the page.

**Changed or left alone.** We did not write a second, non-GPU implementation to guard against a missing GPU (decision 48 refuses that on purpose, for fewer lines). We did not use Philox. We did not use any GPU code in the money or dates path.

**What is ours.** A single rule that ties the hash, the worker split and the GPU together (decision 15), and an open benchmark page. The technique of one thread per iteration and counter-based draws is standard.

## 6. Exercises

1. **Explain.** Why does a counter-based random generator suit a GPU better than a generator with state? Why does it also help a forecast stay the same when one activity is edited?
2. **Try.** Serve the repository and open `perf/` on a machine with WebGPU, then on one without. Read the capability rows and the Monte Carlo rows. Which of them say they are software?
3. **Argue.** Decision 48 chose one back end with no fallback. A project that must work on a site office laptop with an old browser might disagree. Make the best case for each position, and say what evidence would change your mind.

## 7. Sources

Opened: the project files named above (decisions 15, 20, 48; `perf/fmc-scale.js`; notes/measured-on-my-phone.html).

Checked by search 07DEC2026:
- WebGPU specification status: https://www.w3.org/TR/webgpu/ and the dated drafts, for example https://www.w3.org/TR/2026/CRD-webgpu-20260623/ (Candidate Recommendation Drafts; no Snapshot found).
- WebGPU browser versions: https://web.dev/blog/webgpu-supported-major-browsers
- Salmon, Moraes, Dror and Shaw, Parallel random numbers: as easy as 1, 2, 3, SC11, 2011; ARS, Threefry, Philox; Threefry and Philox pass BigCrush: https://users.cs.utah.edu/~hari/teaching/bigdata/random123sc11.pdf and https://github.com/DEShawResearch/random123. Not confirmed: the exact month (November), and the BSD-style licence of the Random123 code (from memory; check the repository; we did not copy it).

Cited from memory, not re-checked: Metropolis and Ulam, The Monte Carlo method, Journal of the American Statistical Association 44, 1949; Metropolis, Rosenbluth, Rosenbluth, Teller and Teller, Equation of state calculations by fast computing machines, Journal of Chemical Physics 21, 1953; the WGSL specification (https://www.w3.org/TR/WGSL/); NVIDIA cuRAND documentation.
