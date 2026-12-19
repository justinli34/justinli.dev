---
title: Training a Swarm of Coding Agents
date: "2026-12-18"
description: We trained four instances of Inkling 2 Mini to work together on Codeforces problems and compared their performance to that of a single agent.
---

I recently participated in White Circle's [Halo post-training competition](https://whitecircle.com/halo/competition) with my friend Andre. We wanted to see if we could train a swarm of agents to outperform a single agent on competitive programming problems.

Our swarm consisted of four instances of the same model (Inkling 2 Mini) that could communicate with each other through a message board. For each Codeforces problem we gave the single agent and the swarm the same constraints: 78,000 tokens and one submission. The swarm had to share its tokens amongst the four agents.

One of the difficulties with using reinforcement learning (RL) to teach the agents to work together was that they rarely did so in the first place. In one of our initial tests the swarm was successful in 69/200 attempts. In all 69 cases the agent that submitted the solution hadn't read a single message from the board. Using these attempts for RL would've inadvertently discouraged the agents from reading the message board.

We got around this by giving each agent a different suggestion as to how it could approach the problem. After running some rollouts (problem attempts), we took examples of successful collaboration and removed the suggestions before training the model on them. The idea was that the agents would learn to collaborate without us having to tell them how to do so (context distillation). We hoped that it would also help to generalize to a swarm of arbitrary size, since we weren't assigning fixed roles to individual agents. For this step we used supervised fine-tuning with low-rank adaptation (LoRA SFT).

We then did three rounds of RL using offline GRPO (Group Relative Policy Optimization). In each round we had the swarm attempt 200 new problems four times each. We saved each rollout and assigned it a reward based primarily on whether the solution was correct. We subtracted the average reward for each problem from the individual rewards (centered advantages) and used these values to train the model. The updated model generated the next round of rollouts.

Doing this offline allowed us to experiment with the reward function without having to regenerate the rollouts. For example, we noticed that an agent would sometimes submit its solution as soon as it passed the sample tests while another agent was still checking it for errors. We reused the second round of rollouts to train a version of the model where only the agent responsible for an incorrect submission was penalized. Incorrect submissions on our validation set dropped from 15 to 10 (out of 90 attempts) and went back up to 14 when we removed the penalty in the third round.

It wasn't always clear how much the agents were helping each other. On [Codeforces 2048F](https://codeforces.com/problemset/problem/2048/F) one agent posted that its brute force solution passed the sample tests. By the time a second agent read the post, it had already tested a faster algorithm against its own brute force solution on 200 randomly generated inputs. It ran another 100 tests before posting its approach and submitting the correct solution.

On [Codeforces 2026D](https://codeforces.com/problemset/problem/2026/D) it was easier to tell. One agent miscalculated where each row of a triangular array started and its code crashed on the sample input. It then read a post from another agent giving the correct formula and suggesting a binary search. In its very next attempt the agent used both and even included the formula in a comment. After fixing an off-by-one error in the search it answered all 15 sample queries correctly and its submission was accepted.

After training, we evaluated the swarm and the single agent on 55 Codeforces problems with three attempts per problem. Prior to training, both were successful in 45 of the 165 attempts. After training, the swarm was successful in 49. Interestingly, the model we had trained to collaborate performed best on its own (53/165). The swarm did outperform the single agent on problems rated 2000 to 2199 but did considerably worse on the more difficult problems. I suspect having an average of 19,500 tokens per agent was a limiting factor here, which we unfortunately couldn't increase due to limited compute.

One of my takeaways from this project is how expensive RL is. Most of the cost of RL came from generating the rollouts. We had to run the swarm 2,400 times just to generate the training data for three rounds. We used about $450 in Modal credits over the course of the project. Of the roughly 50 hours we spent on a B200 GPU, only 11 went towards the four RL training runs.

My other takeaway is that frontier agents don't have very good research taste yet. I used Gemini 4 Neon to help with the experiments and had to constantly babysit it. For example, it would change the reward function based on a single round of rollouts, without considering the downstream effects. A change as simple as penalizing an agent for an incorrect submission was an experiment in and of itself.

I wish we could've done more rounds of RL. With only three rounds the data is quite noisy and the difference between the swarm and the single agent amounted to four correct submissions. I was also interested in whether our approach would generalize to _n_ agents. Having trained the model in groups of four, I would've liked to see how well it performed in groups of two or eight without any additional training.

Ultimately, I think training models to work natively as swarms is a very interesting research direction. [Noam Brown](https://www.dwarkesh.com/p/noam-brown) said he would give the swarm less than 10% of the credit for [OpenAI's Navier–Stokes result](https://openai.com/index/navier-stokes-solution/). I wonder how much better the swarm could've done if more of the model's training had focused specifically on collaboration between agents.

You can read our full writeup [here](https://huggingface.co/spaces/justinli34/inkling-2-mini-swarm-writeup).
