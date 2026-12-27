// Outputs, quizzes, exercises and references of the case files.
import type { Extra } from "../series/SeriesTutorial";

export const EXTRAS: Record<string, Extra> = {
  "mapocho-mine-spill": {
    "output": "Normal conductivity: 260 uS/cm. Pulses at the gauge:\n  02 Dec 14:00, 129 h, peak  1379 uS/cm, lowest pH 4.4\n  09 Dec 07:00,  11 h, peak   501 uS/cm, lowest pH 7.3\n  11 Dec 02:00,  10 h, peak   553 uS/cm, lowest pH 6.1\n  11 Dec 14:00,  10 h, peak   681 uS/cm, lowest pH 4.7\n  14 Dec 07:00,  16 h, peak   795 uS/cm, lowest pH 7.2\n  19 Dec 08:00,  58 h, peak  1843 uS/cm, lowest pH 4.2\n  23 Dec 00:00,   2 h, peak   350 uS/cm, lowest pH 7.5\n\nManganese per 1,000 uS/cm above normal: 23 mg/L before 19 Dec (33 samples), 29 after (10)\n  test 04 Dec: one line 23.5, two lines 21.1, measured 15.4 mg/L\n  test 10 Dec: one line  0.4, two lines  0.3, measured  1.3 mg/L\n  test 17 Dec: one line  0.2, two lines  0.2, measured  0.9 mg/L\n\nDissolved manganese, 3-21 Dec: 183 t (90% interval of the fit: 161 to 195)\nIf the 4 December test is right for the whole period: 133 t\n\n4 Dec: the reported discharge would give 29 mg/L, the laboratory measured 15.4",
    "quiz": [
      {
        "q": "Why do we use conductivity and not manganese to find the pulses?",
        "options": [
          "The gauge records conductivity every hour, and manganese needs a laboratory",
          "Conductivity is what harms the fish, and manganese is harmless to them",
          "Manganese cannot be measured in water that is moving as fast as this"
        ],
        "answer": 0,
        "why": "Conductivity is a stand-in. It is cheap and continuous, but it needs samples to be turned into manganese."
      },
      {
        "q": "The reported discharge predicts twice the manganese that was measured. What can you conclude?",
        "options": [
          "The company reported a discharge that was larger than the real one",
          "The state laboratory made a mistake with its sample of that day",
          "The numbers do not agree, and more measurements must show why"
        ],
        "answer": 2,
        "why": "Settling, a changing spill and a wrong flow would all look the same with these data."
      },
      {
        "q": "Why was the sample of 4 December at the gauge left out of the fit?",
        "options": [
          "Because it was taken by the state and the others by the company",
          "To test the line with a value that it has not seen before",
          "Because its manganese is too high to follow a straight line"
        ],
        "answer": 1,
        "why": "A line always looks good on its own data. The left-out sample showed an error of about a third."
      }
    ],
    "exercise": {
      "title": "When will the water arrive?",
      "task": "The company reported one discharge that started on 8 December at 23:00 and another on 19 December at 00:00. Use the first one to measure how long the water takes to reach the gauge. Then predict the arrival of the second one, and check it. Why might a third pulse, in autumn, take longer?",
      "solution": "import pandas as pd\nDATA = \"https://raw.githubusercontent.com/gaolivaresm/mapocho-2026/e73fd8b/data/\"\nec = pd.read_csv(DATA + \"dga/dga_los_almendros_horario.csv\", parse_dates=[\"t\"], index_col=\"t\").CE_media.dropna()\n\ndef arrival(start):                                             # first hour above normal after the discharge starts\n    after = ec[start:]\n    return after[after > 260 + 60].index[0]\n\nlag = arrival(\"2026-12-08 23:00\") - pd.Timestamp(\"2026-12-08 23:00\")\nstart = pd.Timestamp(\"2026-12-19 00:00\")\nprint(f\"8 December: the water took {lag.total_seconds()/3600:.0f} hours\")\nprint(f\"19 December: expected {start + lag:%H:%M}, observed {arrival(start):%H:%M}\")",
      "output": "8 December: the water took 8 hours\n19 December: expected 08:00, observed 08:00",
      "note": "The prediction works to the hour. Do not trust it too much: it rests on one pulse, the data are hourly, and the start times are the company's. In autumn the river carries less water, flows more slowly, and the same trip takes longer."
    },
    "refs": [
      {
        "text": "Olivares, G. A. (2026). Derrame minero Los Bronces–Mapocho 2026: balance de masa y pronóstico abierto, version 2.0.1. Data and text CC BY 4.0. Hourly gauge data: Dirección General de Aguas, compiled by Minería Transparente (CC BY 4.0). Laboratory data: SMA and DGA.",
        "url": "https://github.com/gaolivaresm/mapocho-2026"
      },
      {
        "text": "Superintendencia del Medio Ambiente, Chile. Provisional measure MP-016-2026, with the company's daily water balances and laboratory sheets.",
        "url": "https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536"
      },
      {
        "text": "Instituto Nacional de Normalización, Chile. NCh 1333: water quality requirements for different uses (irrigation limit for manganese: 0.2 mg/L)."
      }
    ]
  }
};
