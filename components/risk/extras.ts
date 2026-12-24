// Outputs, exercises and references for the Risk & Decision Analysis series.
// Every output below was produced by running the code shown next to it.
export interface RiskExtra {
  output: string;
  quiz: { q: string; options: string[]; answer: number; why: string }[];
  exercise: { title: string; task: string; solution: string; output: string; note: string };
  refs: { text: string; doi?: string }[];
}

export const EXTRAS: Record<string, RiskExtra> = {
  "systems-risk-analysis": {
    "output": "No data    5.0% of pixels\nLow       66.0% of pixels\nMedium    21.8% of pixels\nHigh       7.2% of pixels\n\nExpected loss: routine = 1.0, disaster = 1.0\nLoss if it happens: routine = 2, disaster = 100",
    "quiz": [
      {
        "q": "Two scenarios have the same probability × consequence. What do you know?",
        "options": [
          "They carry the same risk and need the same response",
          "They have the same expected loss, and nothing more",
          "They are equally likely to happen in a given year"
        ],
        "answer": 1,
        "why": "The product is an average. A rare disaster and a frequent nuisance can share it."
      },
      {
        "q": "A classifier gives a pixel a score of 0.8. When may you call that a probability?",
        "options": [
          "When the overall accuracy is above eighty percent",
          "When the score is higher than all its neighbours",
          "When events happen in about 80% of such cases"
        ],
        "answer": 2,
        "why": "That property is calibration. A model can rank pixels well and still be badly calibrated."
      }
    ],
    "exercise": {
      "title": "Draw the risk curve",
      "task": "A beach has four contamination scenarios per season, given as (probability, loss): (0.30, 5), (0.10, 20), (0.03, 80), (0.005, 400). Treat them as mutually exclusive. Compute the expected loss, then the probability of losing at least 5, 20, 80 and 400. Which scenario drives the average, and which one would worry you?",
      "solution": "p, loss = np.array([0.30, 0.10, 0.03, 0.005]), np.array([5, 20, 80, 400])\nprint(\"expected loss:\", round((p * loss).sum(), 2), \" by scenario:\", (p * loss).round(2))\nfor x in loss:\n    print(f\"P(loss >= {x:3d}) = {p[loss >= x].sum():.3f}\")",
      "output": "expected loss: 7.9  by scenario: [1.5 2.  2.4 2. ]\nP(loss >=   5) = 0.435\nP(loss >=  20) = 0.135\nP(loss >=  80) = 0.035\nP(loss >= 400) = 0.005",
      "note": "The severe scenario contributes as much to the average as the medium one, and it is the only one that can cost 400. The curve shows this, and the average does not."
    },
    "refs": [
      {
        "text": "Kaplan, S., & Garrick, B. J. (1981). On the quantitative definition of risk. Risk Analysis, 1(1), 11–27.",
        "doi": "10.1111/j.1539-6924.1981.tb01350.x"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "decision-analysis": {
    "output": "close_beach: EMV = -8.00\nkeep_open: EMV = -9.16\nBest by EMV: close_beach\n\nP(closing is the wrong policy)    = 42.5%\nP(closing looks wrong afterwards) = 82.6%",
    "quiz": [
      {
        "q": "You closed the beach by EMV, and no event occurred. Was the decision wrong?",
        "options": [
          "Not necessarily: a good decision can end badly",
          "Yes: the outcome shows that opening was better",
          "Yes: the probability must have been too high"
        ],
        "answer": 0,
        "why": "Judge a decision by what was known when it was made. Judge the probabilities over many decisions."
      },
      {
        "q": "You have no defensible probabilities. Which rule can you still apply?",
        "options": [
          "Expected monetary value",
          "Expected utility",
          "Minimax regret"
        ],
        "answer": 2,
        "why": "Minimax regret needs only the payoff table. The other two need probabilities."
      }
    ],
    "exercise": {
      "title": "Find the break-even probability",
      "task": "Find the event probability at which closing and keeping the beach open have equal EMV. Then choose between them with minimax regret, which needs no probability. Do the two rules agree at p = 0.18?",
      "solution": "# open: -60p + 2(1-p) = -8   ->   p = 10/62\nprint(f\"break-even p = {10/62:.3f}\")\nregret = {\"close_beach\": {\"event\": 0, \"no_event\": 2 - (-8)},\n          \"keep_open\":   {\"event\": -8 - (-60), \"no_event\": 0}}\nfor option, r in regret.items(): print(option, \"max regret =\", max(r.values()))\nprint(\"minimax regret picks:\", min(regret, key=lambda o: max(regret[o].values())))",
      "output": "break-even p = 0.161\nclose_beach max regret = 10\nkeep_open max regret = 52\nminimax regret picks: close_beach",
      "note": "Both rules pick closing, but for different reasons. At 0.18 the EMV choice is only just past the break-even point, while minimax regret ignores probability altogether."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "hierarchical-holographic-modeling": {
    "output": "Wastewater treatment plant bypass        ['Point-source pollution', 'Non-point-source pollution']  <- cross-cutting\nIndustrial discharge                     ['Point-source pollution', 'Institutional & regulatory']  <- cross-cutting\nMarina / vessel waste                    ['Point-source pollution']\nAgricultural runoff                      ['Non-point-source pollution']\nUrban stormwater                         ['Non-point-source pollution']\nLow flushing / tidal exchange            ['Hydrodynamic & climatic']\nHeavy rainfall events                    ['Hydrodynamic & climatic']\nSea-level rise altering circulation      ['Hydrodynamic & climatic']\nSparse in-situ sampling network          ['Monitoring gaps']\nSatellite revisit / cloud-cover gaps     ['Monitoring gaps']\nSensor drift / calibration lag           ['Monitoring gaps']\nDelayed inter-agency data sharing        ['Institutional & regulatory']\nEnforcement gaps on discharge permits    ['Institutional & regulatory']",
    "quiz": [
      {
        "q": "Why does HHM accept that a scenario appears under two viewpoints?",
        "options": [
          "Overlap marks risks that cut across the system",
          "Overlap makes the final probabilities add up",
          "Overlap shows that the hierarchy is finished"
        ],
        "answer": 0,
        "why": "A repeated item is seen from several sides, which makes it harder to miss and often worth attention."
      },
      {
        "q": "Your tree has 200 scenarios. Can you claim that it is complete?",
        "options": [
          "Yes, if every branch was reviewed by experts",
          "No, no method can prove that a list is complete",
          "Yes, if two separate teams get the same list"
        ],
        "answer": 1,
        "why": "A different set of viewpoints gives a different list. Document the ones you used."
      }
    ],
    "exercise": {
      "title": "Measure what each viewpoint adds",
      "task": "Using the tree in this tutorial, count for each viewpoint how many scenarios only that viewpoint finds. Then add a viewpoint called \"Human behaviour\" with two scenarios of your own and count again. What does a zero mean?",
      "solution": "tree = {\n    \"Point-source pollution\": [\"Wastewater treatment plant bypass\", \"Industrial discharge\", \"Marina / vessel waste\"],\n    \"Non-point-source pollution\": [\"Agricultural runoff\", \"Urban stormwater\", \"Wastewater treatment plant bypass\"],\n    \"Hydrodynamic & climatic\": [\"Low flushing / tidal exchange\", \"Heavy rainfall events\", \"Sea-level rise altering circulation\"],\n    \"Monitoring gaps\": [\"Sparse in-situ sampling network\", \"Satellite revisit / cloud-cover gaps\", \"Sensor drift / calibration lag\"],\n    \"Institutional & regulatory\": [\"Delayed inter-agency data sharing\", \"Enforcement gaps on discharge permits\", \"Industrial discharge\"],\n    \"Human behaviour\": [\"Swimmers ignore the red flag\", \"Tourism office delays the warning\"],\n}\nfor view, items in tree.items():\n    others = {s for v, group in tree.items() if v != view for s in group}\n    print(f\"{view:28s} found only here: {len(set(items) - others)} of {len(items)}\")",
      "output": "Point-source pollution       found only here: 1 of 3\nNon-point-source pollution   found only here: 2 of 3\nHydrodynamic & climatic      found only here: 3 of 3\nMonitoring gaps              found only here: 3 of 3\nInstitutional & regulatory   found only here: 2 of 3\nHuman behaviour              found only here: 2 of 2",
      "note": "A zero would mean that a viewpoint only repeats others. That is not useless, since overlap confirms, but it adds no new scenario."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y. (1981). Hierarchical holographic modeling. IEEE Transactions on Systems, Man, and Cybernetics, 11(9), 606–617.",
        "doi": "10.1109/TSMC.1981.4308759"
      },
      {
        "text": "Kaplan, S., Haimes, Y. Y., & Garrick, B. J. (2001). Fitting hierarchical holographic modeling into the theory of scenario structuring and a resulting refinement to the quantitative definition of risk. Risk Analysis, 21(5), 807–819.",
        "doi": "10.1111/0272-4332.215153"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "multiobjective-tradeoff": {
    "output": "Best-compromise treatment level x = 0.77  (cost=68.0, risk=0.066)",
    "quiz": [
      {
        "q": "A solution lies above the frontier when you minimize cost and risk. What is it?",
        "options": [
          "Dominated: another option is better on both",
          "Unreachable: no option can perform that well",
          "Noninferior: it is as good as any other point"
        ],
        "answer": 0,
        "why": "Above the curve you pay the same and carry more risk. Unreachable points lie below it."
      },
      {
        "q": "What does the surrogate worth function ask the decision-maker?",
        "options": [
          "To state a full utility function in advance",
          "To choose the weights of all the objectives",
          "To judge one specific trade-off at a time"
        ],
        "answer": 2,
        "why": "People judge a concrete exchange more reliably than an abstract weight."
      }
    ],
    "exercise": {
      "title": "Move the compromise",
      "task": "The compromise depends on how much cost the decision-maker accepts per unit of risk removed. Find the treatment level where |d(cost)/d(risk)| equals 100, 316 and 1000. The worked example corresponds to 316. How far does the \"best\" answer move?",
      "solution": "from scipy.optimize import brentq\nratio = lambda x: (150 * x**0.5) / (1.8 * (1 - x))          # |cost'(x) / risk'(x)|\nfor accept in (100, 316, 1000):\n    x = brentq(lambda x: ratio(x) - accept, 1e-6, 1 - 1e-6)\n    print(f\"accept {accept:4d} per unit of risk -> x = {x:.2f}, cost = {100*x**1.5:.0f}, risk = {0.9*(1-x)**2+0.02:.3f}\")",
      "output": "accept  100 per unit of risk -> x = 0.44, cost = 30, risk = 0.298\naccept  316 per unit of risk -> x = 0.77, cost = 67, risk = 0.068\naccept 1000 per unit of risk -> x = 0.92, cost = 88, risk = 0.026",
      "note": "The frontier never changed. Only the preference did, and the answer moved from half treatment to almost full treatment."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y., & Hall, W. A. (1974). Multiobjectives in water resource systems analysis: The surrogate worth trade off method. Water Resources Research, 10(4), 615–624.",
        "doi": "10.1029/WR010i004p00615"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "uncertainty-sensitivity-analysis": {
    "output": "parameter       OAT swing  first-order   total\ndischarge            66.9         0.12    0.21\nflushing_days        44.9         0.04    0.10\ndecay_rate          139.2         0.71    0.84\n\nExplained by single parameters: 87%. Interactions: 13%",
    "quiz": [
      {
        "q": "What does USIM add to an optimization problem?",
        "options": [
          "A ranking of parameters from the largest to the smallest",
          "Sensitivity to uncertain parameters, as an objective",
          "A probability distribution for every model parameter"
        ],
        "answer": 1,
        "why": "You then trade performance against robustness on a frontier."
      },
      {
        "q": "A parameter has first-order index 0.05 and total index 0.40. What does that mean?",
        "options": [
          "It hardly matters, so it can be fixed safely",
          "The indices are wrong, as they must be equal",
          "It matters mostly by interacting with others"
        ],
        "answer": 2,
        "why": "The gap between total and first-order is interaction. Fixing this parameter would be a mistake."
      }
    ],
    "exercise": {
      "title": "What is better data worth?",
      "task": "You can pay for one study: it narrows either decay rate to 0.25–0.35 or discharge to 45–55. Estimate the output variance after each study and compare it with the variance today. Which study would you fund?",
      "solution": "rng = np.random.default_rng(1)\nf = lambda q, t, k: q * t * np.exp(-k * t)\ndef variance(lo, hi): return np.var(f(*rng.uniform(lo, hi, (400_000, 3)).T))\ntoday = variance([20, 2, .1], [80, 12, .6])\nfor name, lo, hi in [(\"study decay rate\", [20, 2, .25], [80, 12, .35]), (\"study discharge\", [45, 2, .1], [55, 12, .6])]:\n    print(f\"{name:17s} removes {1 - variance(lo, hi)/today:.0%} of the output variance\")",
      "output": "study decay rate  removes 76% of the output variance\nstudy discharge   removes 21% of the output variance",
      "note": "The decay-rate study removes far more variance, which is what the Sobol indices predicted."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y., & Hall, W. A. (1977). Sensitivity, responsivity, stability and irreversibility as multiple objectives in civil systems. Advances in Water Resources, 1(2), 71–81.",
        "doi": "10.1016/0309-1708(77)90025-2"
      },
      {
        "text": "Li, D., & Haimes, Y. Y. (1988). The uncertainty sensitivity index method (USIM) and its extension. Naval Research Logistics, 35(6), 655–672."
      },
      {
        "text": "Saltelli, A., et al. (2010). Variance based sensitivity analysis of model output. Design and estimator for the total sensitivity index. Computer Physics Communications, 181(2), 259–270.",
        "doi": "10.1016/j.cpc.2009.09.018"
      },
      {
        "text": "Scheffer, M., Carpenter, S., Foley, J. A., Folke, C., & Walker, B. (2001). Catastrophic shifts in ecosystems. Nature, 413, 591–596.",
        "doi": "10.1038/35098000"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "risk-filtering-ranking-management": {
    "output": "Phase III keeps 7 of 13\nPhase IV keeps 5: hard to see, hard to manage, or severe\n\nPhase V                              expected  worst 5%\nWastewater treatment plant bypass        14.1     139.6\nHeavy rainfall events                    10.0      33.8\nLow flushing / tidal exchange             4.5      23.9\nAgricultural runoff                       8.0      21.7\nUrban stormwater                          7.5      17.5\n\nPhase VII, severe but cut: ['Industrial discharge', 'Sea-level rise altering circulation']",
    "quiz": [
      {
        "q": "What is Phase VII for?",
        "options": [
          "Checking the options against scenarios cut earlier",
          "Ranking the surviving scenarios by their total cost",
          "Feeding operating experience back into the filters"
        ],
        "answer": 0,
        "why": "Filtering defers attention. Phase VII makes sure that deferred does not become forgotten."
      },
      {
        "q": "Why are products of 1–5 scores risky for ranking?",
        "options": [
          "They need more data than real probabilities do",
          "They treat ranks as if they were real quantities",
          "They always put the rarest scenarios on the top"
        ],
        "answer": 1,
        "why": "A 4 is not twice a 2. Multiplying ranks gives a number without a unit."
      }
    ],
    "exercise": {
      "title": "Is the short list stable?",
      "task": "Reviewers often differ by one point. Shift every likelihood and consequence score randomly by −1, 0 or +1 (kept within 1–5), apply the Phase III bar, and repeat 5 000 times. How often does each scenario survive? Which decisions are really coin flips?",
      "solution": "register = {\"Treatment plant bypass\": (3, 5), \"Industrial discharge\": (2, 4), \"Marina waste\": (2, 2),\n            \"Agricultural runoff\": (4, 3), \"Low flushing\": (3, 3), \"Sea-level rise\": (2, 4)}\nrng = np.random.default_rng(0)\nS = np.array(list(register.values()))\nnoisy = np.clip(S + rng.integers(-1, 2, (5000, *S.shape)), 1, 5)\nkeep = (noisy >= 3).all(axis=2).mean(axis=0)\nfor name, k in zip(register, keep): print(f\"{name:24s} survives {k:.0%} of the time\")",
      "output": "Treatment plant bypass   survives 67% of the time\nIndustrial discharge     survives 33% of the time\nMarina waste             survives 11% of the time\nAgricultural runoff      survives 68% of the time\nLow flushing             survives 45% of the time\nSea-level rise           survives 32% of the time",
      "note": "Scenarios one point above the bar survive only about half to two thirds of the time. Treat them as undecided, and send them to Phase VII instead of dropping them."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y., Kaplan, S., & Lambert, J. H. (2002). Risk filtering, ranking, and management framework using hierarchical holographic modeling. Risk Analysis, 22(2), 383–397.",
        "doi": "10.1111/0272-4332.00020"
      },
      {
        "text": "Cox, L. A. (2008). What's wrong with risk matrices? Risk Analysis, 28(2), 497–512.",
        "doi": "10.1111/j.1539-6924.2008.01030.x"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "extreme-events-pmrm": {
    "output": "Policy A: f5 (ordinary E) =   8.42   f4 (extreme-event conditional E) =   25.15   routine-regime E =   7.54\nPolicy B: f5 (ordinary E) =   8.20   f4 (extreme-event conditional E) =   40.53   routine-regime E =   6.50",
    "quiz": [
      {
        "q": "What is a 100-year flood in PMRM terms?",
        "options": [
          "The average damage of extreme floods, f4",
          "The expected damage over a hundred years",
          "A threshold, where the extreme regime can begin"
        ],
        "answer": 2,
        "why": "It is a quantile: the level exceeded with 1% probability per year. f4 is the mean damage beyond it."
      },
      {
        "q": "Two designs have the same f5. What should you ask next?",
        "options": [
          "Which one was cheaper to build and maintain?",
          "How do they compare in the extreme regime?",
          "Which one has the lower routine damage?"
        ],
        "answer": 1,
        "why": "f5 averages the tail away. f4 shows it."
      }
    ],
    "exercise": {
      "title": "Move the boundary of \"extreme\"",
      "task": "Recompute f4 for both policies with the tail set to the worst 10%, 5%, 1% and 0.5%. Does the choice of boundary change which policy looks worse? How much does it change the size of the gap?",
      "solution": "rng = np.random.default_rng(42); n = 1_000_000\nA = np.sort(rng.lognormal(1.95, 0.6, n))\nB = np.sort(np.where(rng.random(n) < 0.995, rng.lognormal(1.85, 0.4, n), rng.lognormal(5.5, 0.5, n)))\nfor tail in (0.10, 0.05, 0.01, 0.005):\n    k = int(n * tail)\n    print(f\"worst {tail:5.1%}: f4 A = {A[-k:].mean():6.1f}   f4 B = {B[-k:].mean():6.1f}\")",
      "output": "worst 10.0%: f4 A =   20.9   f4 B =   26.3\nworst  5.0%: f4 A =   25.0   f4 B =   41.1\nworst  1.0%: f4 A =   35.6   f4 B =  148.3\nworst  0.5%: f4 A =   40.7   f4 B =  275.8",
      "note": "B is worse at every boundary, so the ranking is stable. The size of the gap is not: it grows from about 1.3 times to almost 7 times. Always report the boundary with f4."
    },
    "refs": [
      {
        "text": "Asbeck, E. L., & Haimes, Y. Y. (1984). The partitioned multiobjective risk method. Large Scale Systems, 6(1), 13–38."
      },
      {
        "text": "Rockafellar, R. T., & Uryasev, S. (2000). Optimization of conditional value-at-risk. Journal of Risk, 2(3), 21–41."
      },
      {
        "text": "Kaplan, S., & Garrick, B. J. (1981). On the quantitative definition of risk. Risk Analysis, 1(1), 11–27.",
        "doi": "10.1111/j.1539-6924.1981.tb01350.x"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "multiobjective-decision-trees": {
    "output": "Noninferior (Pareto) set over {cost, health risk}:\n  Always closed            cost=  8.00  risk=  0.50  <- noninferior\n  Always open              cost=  1.06  risk=  4.42  <- noninferior\n  Monitor, then respond    cost=  2.80  risk=  0.91  <- noninferior",
    "quiz": [
      {
        "q": "Why can't you drop branches early in a multiobjective tree?",
        "options": [
          "A branch may be noninferior once combined upstream",
          "Every branch must have the same probability weight",
          "Vectors of objectives cannot be averaged at all"
        ],
        "answer": 0,
        "why": "You may discard only what is dominated. Everything else is carried forward."
      },
      {
        "q": "What can information add in the multiobjective case?",
        "options": [
          "A lower expected value on every one of the objectives",
          "A guarantee that one single option is the best",
          "A new option that was not reachable without it"
        ],
        "answer": 2,
        "why": "\"Respond when warned\" exists only if there is a warning."
      }
    ],
    "exercise": {
      "title": "When is monitoring not worth it?",
      "task": "Let the warning system miss a share m of the events. Compute cost and risk for the monitored strategy at m = 0, 0.2 and 0.5. Then find the monitoring cost at which a perfect system is dominated by \"Always closed\".",
      "solution": "p = 0.18\ndef monitored(fee, m):\n    cost = fee + p * (m * 15 + (1 - m) * 8) + (1 - p) * (-2)\n    risk = p * (m * 20 + (1 - m) * 0.5) + (1 - p) * 1\n    return cost, risk\nfor m in (0, 0.2, 0.5): print(f\"missed {m:.0%}: cost = {monitored(3, m)[0]:.2f}, risk = {monitored(3, m)[1]:.2f}\")\nprint(\"always open: cost = 1.06, risk = 4.42.  always closed: cost = 8.00, risk = 0.50\")\nprint(f\"dominated by 'always closed' once the fee reaches {8 - monitored(0, 0)[0]:.2f}\")",
      "output": "missed 0%: cost = 2.80, risk = 0.91\nmissed 20%: cost = 3.05, risk = 1.61\nmissed 50%: cost = 3.43, risk = 2.67\nalways open: cost = 1.06, risk = 4.42.  always closed: cost = 8.00, risk = 0.50\ndominated by 'always closed' once the fee reaches 8.20",
      "note": "Even a system that misses half of the events stays on the frontier here. It is cheaper than closing and safer than opening."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y., Li, D., & Tulsiani, V. (1990). Multiobjective decision-tree analysis. Risk Analysis, 10(1), 111–127.",
        "doi": "10.1111/j.1539-6924.1990.tb01026.x"
      },
      {
        "text": "Haimes, Y. Y., & Hall, W. A. (1974). Multiobjectives in water resource systems analysis: The surrogate worth trade off method. Water Resources Research, 10(4), 615–624.",
        "doi": "10.1029/WR010i004p00615"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "multiobjective-risk-impact-analysis": {
    "output": "Two-stage ordinary expected value: cost=3.12  risk=9.93\nExtreme-event path 'event -> event' (p=5.4%): cost=37.00  risk=48.00\n\nNaive (no-propagation) estimate of worst-case risk: 40.00\nActual worst-case risk with resilience loss propagated: 48.00\n\nAll paths:\n  event -> event         p=0.054  cost= 37.00  risk= 48.00\n  event -> no_event      p=0.126  cost= 15.00  risk= 23.00\n  no_event -> event      p=0.148  cost= 13.00  risk= 21.00\n  no_event -> no_event   p=0.672  cost= -4.00  risk=  2.00",
    "quiz": [
      {
        "q": "After an event, the system is weaker. What does that do to the worst case?",
        "options": [
          "It becomes both more likely and more severe",
          "It stays the same, since years are independent",
          "It becomes less likely, since events alternate"
        ],
        "answer": 0,
        "why": "The propagation raises the second-year probability and its consequences."
      },
      {
        "q": "What is a trigger point in an adaptive plan?",
        "options": [
          "The date on which the original plan expires",
          "A condition that tells you to change course",
          "The largest loss that the budget can cover"
        ],
        "answer": 1,
        "why": "It is agreed in advance and monitored, so that the change does not depend on hindsight."
      }
    ],
    "exercise": {
      "title": "Add a third year",
      "task": "Extend the tree to three years with the same rule: after an event, next year's probability is 0.30, otherwise 0.18. Compute the probability of two or more events in three years. Compare it with the answer when years are independent at 0.18.",
      "solution": "from itertools import product\ndef two_or_more(p_after):\n    total = 0\n    for path in product([1, 0], repeat=3):\n        prob, previous = 1, 0\n        for event in path:\n            p = p_after if previous else 0.18\n            prob *= p if event else 1 - p\n            previous = event\n        total += prob * (sum(path) >= 2)\n    return total\nprint(f\"with propagation: {two_or_more(0.30):.1%}   independent years: {two_or_more(0.18):.1%}\")",
      "output": "with propagation: 12.1%   independent years: 8.6%",
      "note": "Propagation makes repeated bad years about 40% more likely than independence suggests."
    },
    "refs": [
      {
        "text": "Gomide, F. A. C., & Haimes, Y. Y. (1984). The multiobjective multistage impact analysis method: Theoretical basis. IEEE Transactions on Systems, Man, and Cybernetics, 14(1), 88–98."
      },
      {
        "text": "Leach, M. R., & Haimes, Y. Y. (1987). Multiobjective risk-impact analysis method. Risk Analysis, 7(2), 225–241.",
        "doi": "10.1111/j.1539-6924.1987.tb00984.x"
      },
      {
        "text": "Dicdican, R. Y., & Haimes, Y. Y. (2005). Relating multiobjective decision trees to the multiobjective risk impact analysis method. Systems Engineering, 8(2), 95–108.",
        "doi": "10.1002/sys.20024"
      },
      {
        "text": "Haasnoot, M., Kwakkel, J. H., Walker, W. E., & ter Maat, J. (2013). Dynamic adaptive policy pathways: A method for crafting robust decisions for a deeply uncertain world. Global Environmental Change, 23(2), 485–498.",
        "doi": "10.1016/j.gloenvcha.2012.12.006"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "statistics-of-extremes-pmrm": {
    "output": "Largest value on record: 44.2. Threshold of interest: 44.9\nEmpirical f4 there: no data. GPD f4: 49.1 (shape -0.05). True f4: 53.7\nMean excess over the threshold: GPD 4.2, true 8.8\n\nall records                  n=500  median 53.1  90% of estimates 47.8 to 61.3\nrecords that miss the range  n= 68  median 48.7  90% of estimates 46.0 to 52.1",
    "quiz": [
      {
        "q": "Your record contains no extreme event. What does that do to a GPD estimate of f4?",
        "options": [
          "It makes the estimate more reliable than usual",
          "It has no effect, since the GPD extrapolates",
          "It tends to bias the estimate downwards"
        ],
        "answer": 2,
        "why": "In the experiment, the 14% of records without an extreme event had a median near 49, against a true 53.7."
      },
      {
        "q": "Which assumption does tail extrapolation rest on?",
        "options": [
          "The tail keeps its shape beyond the data",
          "The sample mean equals the true mean",
          "The body of the data must be normal"
        ],
        "answer": 0,
        "why": "It cannot be checked with the data at hand, so state it."
      }
    ],
    "exercise": {
      "title": "Put an interval on the extrapolation",
      "task": "A single estimate hides how fragile it is. Bootstrap the field record 300 times, refit the GPD each time, and report a 90% interval for f4. Does the interval contain the true value of 53.7?",
      "solution": "rng = np.random.default_rng(5)\nboot = [gpd_f4(rng.choice(sample, len(sample)))[0] for _ in range(300)]\nlo, hi = np.percentile(boot, [5, 95])\nprint(f\"estimate {est:.1f}, 90% bootstrap interval {lo:.1f} to {hi:.1f}, true value {true_f4:.1f}\")",
      "output": "estimate 49.1, 90% bootstrap interval 45.5 to 54.4, true value 53.7",
      "note": "The interval contains the true value here, but only near its upper end. The bootstrap resamples a record that has no extreme event in it, so it inherits the same optimism."
    },
    "refs": [
      {
        "text": "Mitsiopoulos, J., Haimes, Y. Y., & Li, D. (1991). Approximating catastrophic risk through statistics of extremes. Water Resources Research, 27.",
        "doi": "10.1029/91WR00333"
      },
      {
        "text": "Mitsiopoulos, J., & Haimes, Y. Y. (1989). Generalized quantification of risk associated with extreme events. Risk Analysis, 9(2), 243–254.",
        "doi": "10.1111/j.1539-6924.1989.tb01244.x"
      },
      {
        "text": "Romei, S. F., Haimes, Y. Y., & Li, D. (1992). Exact determination and sensitivity analysis of a risk measure of extreme events. Information and Decision Technologies, 18, 265–282."
      },
      {
        "text": "Milly, P. C. D., et al. (2008). Stationarity is dead: Whither water management? Science, 319(5863), 573–574.",
        "doi": "10.1126/science.1151915"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  },
  "systems-based-guiding-principles": {
    "output": " #  Principle                                                          Covered in\n----------------------------------------------------------------------------------------------------\n 1  Holism bridges risk analysis and systems engineering               01 - Systems & Risk Analysis\n 2  The whole risk process must be systemic and integrated, not disconnected steps 06 - Risk Filtering, Ranking, and Management (RFRM)\n 3  Models and their state variables are central to any quantitative risk claim 01 - Systems & Risk Analysis (Ch.2 on modeling itself wasn't covered)\n 4  Complex systems of systems need multiple models for multiple perspectives 03 - Hierarchical Holographic Modeling\n 5  Meta-modeling and subsystem integration must derive from the system's own intrinsic states 09 - Multiobjective Risk Impact Analysis (MRIAM)\n 6  Multiple conflicting, competing objectives are inherent to risk management 04 - Multiobjective Trade-off / 08 - Multiobjective Decision Trees\n 7  Risk analysis must account for both epistemic and aleatory uncertainty 05 - Uncertainty and Sensitivity Analysis\n 8  Risk analysis must account for low-probability, high-consequence events 07 - Extreme Events & PMRM / 10 - Statistics of Extremes\n 9  The time frame is central to quantitative risk analysis            09 - Multiobjective Risk Impact Analysis (MRIAM)\n10  Risk analysis must be holistic, adaptive, incremental, and sustained 06 - RFRM's operational feedback phase, and this series as a whole",
    "quiz": [
      {
        "q": "Which principle does a one-time risk report break?",
        "options": [
          "The first: it is not holistic",
          "The tenth: it is not sustained",
          "The third: it has no models"
        ],
        "answer": 1,
        "why": "The tenth asks for data collection, progress metrics and criteria for acting, over time."
      },
      {
        "q": "Better monitoring data arrive. Which uncertainty shrinks?",
        "options": [
          "Aleatory",
          "Both equally",
          "Epistemic"
        ],
        "answer": 2,
        "why": "Knowledge gaps shrink with data. Natural variability does not."
      }
    ],
    "exercise": {
      "title": "Audit a project of your own",
      "task": "Take a risk study you know, such as a flood map or a spill plan. Score each principle from 0 (ignored) to 3 (done and documented), and list the two weakest. Write one concrete action for each. The scores below are an example.",
      "solution": "scores = {\"Holistic view\": 2, \"Integrated process\": 1, \"Explicit models\": 3, \"Several perspectives\": 1,\n          \"Subsystem links\": 0, \"Competing objectives\": 2, \"Epistemic vs aleatory\": 1,\n          \"Extreme events\": 2, \"Time frame\": 1, \"Sustained over time\": 0}\nprint(f\"total {sum(scores.values())} of {3*len(scores)}\")\nfor name in sorted(scores, key=scores.get)[:2]: print(\"weakest:\", name, scores[name])",
      "output": "total 13 of 30\nweakest: Subsystem links 0\nweakest: Sustained over time 0",
      "note": "The value is in the action you write down for the weakest two, not in the total."
    },
    "refs": [
      {
        "text": "Haimes, Y. Y. (2012). Systems-based guiding principles for risk modeling, planning, assessment, management, and communication. Risk Analysis, 32(9), 1451–1467.",
        "doi": "10.1111/j.1539-6924.2012.01809.x"
      },
      {
        "text": "Haimes, Y. Y. (2015). Risk Modeling, Assessment, and Management (4th ed.). Wiley. ISBN 978-1-119-01798-1."
      }
    ]
  }
};
