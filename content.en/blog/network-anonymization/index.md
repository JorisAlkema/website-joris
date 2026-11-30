+++
title = "Making network anonymization practical"
date = 2026-10-08
author = "Joris D.C. Alkema"
tags = ["network science", "privacy", "algorithms", "optimization"]
description = "My MSc thesis and paper on making budgeted network anonymization faster and more effective."
draft = false
style = "research-article.css"
+++

{{< research-publication >}}

Social network data are valuable for research, but before such data can be shared, it should not be possible to identify the individuals in them. Removing names and other direct identifiers is not sufficient. Someone who knows only how many contacts a person has, and how many of those contacts know each other, can often single that person out. This pair of numbers is the node's *signature* (in the paper, its degree–triangle ego state).

An existing greedy algorithm reduces this risk by deleting a limited number of edges (the *budget*), each time choosing the edge that leaves the fewest nodes with a unique signature. In my MSc thesis and the paper that followed, I made this method much faster without changing its output, and then used the time saved to test other rules for choosing the next edge. The four figures below explain both contributions on a small example network of 20 nodes and 32 edges.

{{< research-anim scene="problem" script="assets/anon-anim.js" >}}
Figure 1: The anonymization problem. Nodes are labelled (degree, triangles); unique nodes are shown in red. *U* denotes the number of unique nodes.
{{< /research-anim >}}

The reference greedy algorithm scores every remaining edge before each deletion. The original implementation scored an edge by deleting it, recomputing the signatures of the affected nodes, recounting how many nodes share each signature in the whole graph, and undoing the deletion. Profiling in the thesis showed that this global recount was the dominant cost. The score of an edge is ΔU, the change in the number of unique nodes *U* if that edge were deleted; negative values are improvements, so −2 means two fewer unique nodes. My first contribution, FastTracking, computes the same score from only the nodes that the edge affects, while maintaining the number of nodes with each signature.

{{< research-anim scene="eval" script="assets/anon-anim.js" >}}
Figure 2: Scoring candidate edges. Both panels advance at the same rate per node. The reference (a) recounts every node for every candidate (lightly shaded). FastTracking (b) computes only the endpoints and their common neighbours (shaded and outlined), whose new signatures appear in bold italics.
{{< /research-anim >}}

The second part of the speed-up is to avoid scoring an edge again when its score cannot have changed. FastTracking stores each score and records which signature counts it relied on (its score dependencies). After a deletion, it recomputes a score only if the edge touches a node that changed, or if one of the counts it relied on changed.

{{< research-anim scene="cache" script="assets/anon-anim.js" >}}
Figure 3: Reusing stored scores. The number on each edge is its stored score ΔU. Blue question marks indicate scores that have become invalid: dotted edges touch a changed node, and dash-dotted edges relied on a signature count that changed. In a graph this small, a large share of the scores becomes invalid at each step.
{{< /research-anim >}}

Because scoring had become much cheaper, it became practical to compare different rules for choosing the next edge. Ties are common: several edges often give the same reduction in *U*, and the greedy rule then takes the first of them in a fixed edge order. The main alternative rule, ClassTargeted, adds a small bonus for each currently unique node that a deletion affects, so that among tied edges it prefers the one that changes unique nodes themselves, rather than one that only hides them by giving other nodes the same signature. In the experiments, this rule reached a lower *U* than greedy within the same budget on 15 of the 17 networks. ClassTargeted builds on FastTracking and uses the same incremental scoring and stored scores.

{{< research-anim scene="rule" script="assets/anon-anim.js" >}}
Figure 4: The greedy rule (a) and ClassTargeted (b) with the same budget of four deletions. Shaded nodes are changed by the chosen edge; unique nodes among them have a thick outline. In (a), the unique nodes that step 2 hides behind other nodes have a dashed outline. The grid below each graph shows how many nodes share each (degree, triangles) signature, and the arrows show where the changed nodes move. The two rules first differ in step 2, where two edges are tied, and ClassTargeted breaks another tie in step 3. In this example, the greedy rule stops at *U* = 2, whereas ClassTargeted reaches *U* = 0.
{{< /research-anim >}}

In the paper's experiments on 17 real networks with a deletion budget of 5% of the edges, FastTracking was about 1,900 times faster than the reference (geometric mean 1,907×), reducing the median running time from 17 minutes to 0.45 seconds while producing the same deletion sequence. ClassTargeted increased the mean reduction in unique nodes from 73.5% to 83.5%, with a median running time below half a second. A third variant, CT-LNS, combines ClassTargeted with large neighbourhood search and reached 85.7%, with a median running time of 1.2 seconds. The implementation is available on [GitHub](https://github.com/JorisAlkema/optianon/tree/paper/2026-fast-effective-search). In my current position at Leiden University, I am extending this work to population-scale network data from Statistics Netherlands (CBS).
