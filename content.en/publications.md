+++
title = "Publications"
url = "/en/publications/"
translationKey = "publications"
layout = "publications"
description = "Publications by Joris D.C. Alkema."
aliases = ["/blog/", "/blog/network-anonymization/"]
+++

ORCID: [0009-0001-2816-4467](https://orcid.org/0009-0001-2816-4467)

## Forthcoming

### Fast and Effective Search for Budgeted Network Anonymization

Joris D.C. Alkema, Rachel G. de Jong, Kristian F.D. Rietveld and Frank W. Takes

In *Complex Networks & Their Applications XV*, proceedings of [COMPLEX NETWORKS 2026](https://complexnetworks.org/). Springer, forthcoming. Peer-reviewed conference paper.

[Accepted manuscript (PDF)](/papers/alkema-2026-budgeted-network-anonymization-accepted-manuscript.pdf) · [Code](https://github.com/JorisAlkema/optianon/tree/paper/2026-fast-effective-search) · DOI: [10.1007/978-3-032-48580-9_3](https://doi.org/10.1007/978-3-032-48580-9_3) (active once the volume is published)

**Abstract.** Released social network data can violate the privacy of individuals, even without direct identifiers. We address this so-called identification risk by proposing fast and effective algorithms for budgeted network anonymization. Given a fixed edge deletion budget, the objective is to anonymize the network by minimizing the number of structurally unique nodes. Building upon an existing greedy algorithm, we introduce computational optimizations and two search algorithms to do so. First, FastTracking accelerates greedy using local structural updates and cached scores, which together result in an average speedup of 1,907× across 17 networks. Second, the ClassTargeted algorithm efficiently directs the search towards currently unique nodes, increasing mean uniqueness reduction from 73.5% to 83.5% while retaining subsecond median runtime. Third, CT-LNS combines targeted selection with large neighbourhood search to revise edge-deletion sets and further improves solution quality. Across 17 networks at a 5% edge deletion budget, CT-LNS achieves a mean uniqueness reduction of 85.7% while being 356× faster. In summary, the proposed algorithms are substantially faster and more effective, paving the way for anonymizing population-scale social networks at an unprecedented scale.

The PDF is the accepted manuscript: after peer review, but before the publisher's copy-editing and typesetting. It is not the Version of Record ([terms of use](https://www.springernature.com/gp/open-research/policies/accepted-manuscript-terms)).
