import type { OptionKey, QuestionOption } from "@/types/exam";

export type TiuCategory = "ALL" | "DERET" | "PERSEN" | "ALJABAR" | "CERITA";

export interface GeneratedTiuQuestion {
  id: string;
  category: Exclude<TiuCategory, "ALL">;
  topicLabel: string;
  stem: string;
  options: QuestionOption[];
  correctOption: OptionKey;
  explanation: string;
}

const KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildNumericOptions(
  correctValue: number,
  offsets: number[],
  formatter: (n: number) => string = (n) => String(n)
): { options: QuestionOption[]; correctOption: OptionKey } {
  const seen = new Set<number>([correctValue]);
  const distractors: number[] = [];

  for (const delta of shuffle(offsets)) {
    const candidate = correctValue + delta;
    if (candidate > 0 && !seen.has(candidate)) {
      seen.add(candidate);
      distractors.push(candidate);
    }
    if (distractors.length === 4) break;
  }

  let fallbackDelta = 1;
  while (distractors.length < 4) {
    const candidate = correctValue + fallbackDelta;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      distractors.push(candidate);
    }
    fallbackDelta += 1;
  }

  const mixed = shuffle([correctValue, ...distractors]);
  const correctIdx = mixed.indexOf(correctValue);
  const options: QuestionOption[] = mixed.map((val, idx) => ({
    key: KEYS[idx],
    text: formatter(val),
  }));

  return {
    options,
    correctOption: KEYS[correctIdx],
  };
}

function generateStepSeries(): GeneratedTiuQuestion {
  const start = randInt(2, 18);
  const firstStep = randInt(2, 6);
  const stepIncrement = pick([2, 3, 4]);

  const terms = [start];
  let step = firstStep;
  for (let i = 0; i < 4; i += 1) {
    terms.push(terms[terms.length - 1] + step);
    step += stepIncrement;
  }
  const answer = terms[terms.length - 1] + step;
  const diffs = [
    firstStep,
    firstStep + stepIncrement,
    firstStep + stepIncrement * 2,
    firstStep + stepIncrement * 3,
  ];

  const { options, correctOption } = buildNumericOptions(answer, [
    -stepIncrement,
    -2,
    -1,
    1,
    2,
    stepIncrement,
    stepIncrement + 2,
  ]);

  return {
    id: `tiu-step-${Date.now()}-${randInt(100, 999)}`,
    category: "DERET",
    topicLabel: "Deret Bertingkat",
    stem: `Tentukan angka selanjutnya dari deret berikut:\n${terms.join(", ")}, ...`,
    options,
    correctOption,
    explanation: `Pola selisih antar-suku meningkat tetap sebesar +${stepIncrement}: ${diffs.map((d) => `+${d}`).join(", ")}. Maka selisih berikutnya adalah +${step}, sehingga ${terms[terms.length - 1]} + ${step} = ${answer}.`,
  };
}

function generateDualSeries(): GeneratedTiuQuestion {
  const a0 = randInt(5, 20);
  const da = randInt(2, 6);
  const b0 = randInt(25, 45);
  const db = randInt(2, 5);

  // Posisi ganjil: a0, a0+da, a0+2da, [answer = a0+3da]
  // Posisi genap: b0, b0-db, b0-2db
  const terms = [
    a0,
    b0,
    a0 + da,
    b0 - db,
    a0 + 2 * da,
    b0 - 2 * db,
  ];
  const answer = a0 + 3 * da;

  const { options, correctOption } = buildNumericOptions(answer, [
    -da,
    -2,
    -1,
    1,
    2,
    da,
    3,
  ]);

  return {
    id: `tiu-dual-${Date.now()}-${randInt(100, 999)}`,
    category: "DERET",
    topicLabel: "Deret Larik Ganda",
    stem: `Tentukan angka selanjutnya dari deret larik ganda berikut:\n${terms.join(", ")}, ...`,
    options,
    correctOption,
    explanation: `Deret terdiri dari dua pola berselang-seling. Posisi ganjil bertambah +${da} (${a0}, ${a0 + da}, ${a0 + 2 * da}, ...) sedangkan posisi genap berkurang -${db} (${b0}, ${b0 - db}, ${b0 - 2 * db}). Suku ke-7 berada di posisi ganjil: ${a0 + 2 * da} + ${da} = ${answer}.`,
  };
}

function generatePercentFraction(): GeneratedTiuQuestion {
  const pct = pick([15, 20, 25, 30, 35, 40, 45, 60]);
  const baseA = pick([80, 120, 160, 200, 240, 300, 400]);
  const denom = pick([4, 5, 8]);
  const baseB = denom * randInt(6, 20);

  const partA = (pct * baseA) / 100;
  const partB = baseB / denom;
  const answer = partA + partB;

  const { options, correctOption } = buildNumericOptions(answer, [
    -12,
    -8,
    -4,
    4,
    6,
    10,
    12,
  ]);

  return {
    id: `tiu-pct-${Date.now()}-${randInt(100, 999)}`,
    category: "PERSEN",
    topicLabel: "Persentase & Pecahan",
    stem: `Hasil dari ${pct}% dari ${baseA} ditambah 1/${denom} dari ${baseB} adalah...`,
    options,
    correctOption,
    explanation: `Hitung masing-masing bagian: ${pct}% × ${baseA} = ${partA}, kemudian 1/${denom} × ${baseB} = ${partB}. Jumlah keduanya adalah ${partA} + ${partB} = ${answer}.`,
  };
}

function generateLinearAlgebra(): GeneratedTiuQuestion {
  const useSquareDiff = Math.random() < 0.45;

  if (useSquareDiff) {
    const diff = pick([4, 6, 8, 10]);
    const b = randInt(8, 20);
    const a = b + diff;
    const answer = a + b;

    const { options, correctOption } = buildNumericOptions(answer, [
      -6,
      -4,
      -2,
      2,
      4,
      6,
      8,
    ]);

    return {
      id: `tiu-sq-${Date.now()}-${randInt(100, 999)}`,
      category: "ALJABAR",
      topicLabel: "Selisih Kuadrat Cepat",
      stem: `Nilai dari (${a}² − ${b}²) ÷ ${diff} adalah...`,
      options,
      correctOption,
      explanation: `Gunakan sifat selisih kuadrat a² − b² = (a − b)(a + b). Maka (${a} − ${b})(${a} + ${b}) ÷ ${diff} = (${diff} × ${answer}) ÷ ${diff} = ${answer}.`,
    };
  }

  const x = randInt(3, 14);
  const coeffA = pick([2, 3, 4, 5]);
  const constB = randInt(4, 15);
  const rhs = coeffA * x + constB;

  const coeffM = pick([2, 3, 4]);
  const constN = randInt(1, 9);
  const answer = coeffM * x - constN;

  const { options, correctOption } = buildNumericOptions(answer, [
    -5,
    -3,
    -2,
    2,
    3,
    5,
    6,
  ]);

  return {
    id: `tiu-lin-${Date.now()}-${randInt(100, 999)}`,
    category: "ALJABAR",
    topicLabel: "Aljabar Linear",
    stem: `Jika ${coeffA}x + ${constB} = ${rhs}, maka nilai dari ${coeffM}x − ${constN} adalah...`,
    options,
    correctOption,
    explanation: `Cari nilai x dulu: ${coeffA}x = ${rhs} − ${constB} = ${rhs - constB}, sehingga x = ${x}. Substitusikan ke ${coeffM}x − ${constN} = ${coeffM}(${x}) − ${constN} = ${coeffM * x} − ${constN} = ${answer}.`,
  };
}

function generateProjectRatio(): GeneratedTiuQuestion {
  // Pilih pasangan (p1, h1) dan h2 yang habis membagi p1*h1
  const presets: Array<[number, number, number]> = [
    [12, 20, 15],
    [10, 24, 16],
    [15, 16, 12],
    [18, 20, 15],
    [14, 18, 12],
    [16, 15, 10],
    [20, 18, 15],
    [9, 20, 12],
    [8, 30, 20],
  ];
  const [p1, h1, h2] = pick(presets);
  const totalWork = p1 * h1;
  const answer = totalWork / h2;

  const { options, correctOption } = buildNumericOptions(
    answer,
    [-4, -3, -2, -1, 2, 3, 4, 6],
    (n) => `${n} pekerja`
  );

  return {
    id: `tiu-ratio-${Date.now()}-${randInt(100, 999)}`,
    category: "CERITA",
    topicLabel: "Perbandingan Berbalik Nilai",
    stem: `Sebuah pekerjaan konstruksi dapat diselesaikan oleh ${p1} pekerja dalam waktu ${h1} hari. Jika target dipercepat agar selesai dalam ${h2} hari, berapa total pekerja yang dibutuhkan?`,
    options,
    correctOption,
    explanation: `Karena waktu dipercepat, jumlah pekerja harus bertambah (perbandingan berbalik nilai): ${p1} × ${h1} = P × ${h2} → ${totalWork} = ${h2}P → P = ${totalWork} ÷ ${h2} = ${answer} pekerja.`,
  };
}

function generateDiscountOrSpeed(): GeneratedTiuQuestion {
  if (Math.random() < 0.5) {
    const speed = pick([50, 60, 70, 75, 80, 90]);
    const hours = pick([2, 3, 4]);
    const distance = speed * hours;
    const startHour = randInt(6, 11);
    const startMin = pick([0, 15, 30, 45]);
    const endHour = startHour + hours;

    const fmtTime = (h: number, m: number) =>
      `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;

    const correctMinutes = endHour * 60 + startMin;
    const { options, correctOption } = buildNumericOptions(
      correctMinutes,
      [-45, -30, -15, 15, 30, 45, 60],
      (totalMin) => fmtTime(Math.floor(totalMin / 60), totalMin % 60)
    );

    return {
      id: `tiu-speed-${Date.now()}-${randInt(100, 999)}`,
      category: "CERITA",
      topicLabel: "Jarak, Kecepatan & Waktu",
      stem: `Sebuah kereta berangkat pukul ${fmtTime(startHour, startMin)} menempuh jarak ${distance} km dengan kecepatan rata-rata ${speed} km/jam tanpa berhenti. Pukul berapa kereta tiba di tujuan?`,
      options,
      correctOption,
      explanation: `Waktu tempuh = Jarak ÷ Kecepatan = ${distance} ÷ ${speed} = ${hours} jam. Berangkat pukul ${fmtTime(startHour, startMin)} + ${hours} jam = pukul ${fmtTime(endHour, startMin)}.`,
    };
  }

  const price = pick([80000, 120000, 150000, 160000, 200000, 240000, 300000]);
  const discount = pick([15, 20, 25, 30, 40]);
  const answer = (price * (100 - discount)) / 100;
  const fmtRp = (n: number) =>
    `Rp${new Intl.NumberFormat("id-ID").format(n)}`;

  const { options, correctOption } = buildNumericOptions(
    answer,
    [-15000, -10000, -5000, 5000, 10000, 15000, 20000],
    fmtRp
  );

  return {
    id: `tiu-disc-${Date.now()}-${randInt(100, 999)}`,
    category: "CERITA",
    topicLabel: "Aritmatika Sosial (Diskon)",
    stem: `Harga normal sebuah paket modul persiapan CPNS adalah ${fmtRp(price)}. Jika toko memberikan diskon sebesar ${discount}%, berapakah harga yang harus dibayar pembeli?`,
    options,
    correctOption,
    explanation: `Diskon ${discount}% berarti pembeli membayar ${100 - discount}% dari harga normal: ${100 - discount}% × ${fmtRp(price)} = ${fmtRp(answer)}.`,
  };
}

export function generateTiuQuestion(
  category: TiuCategory = "ALL"
): GeneratedTiuQuestion {
  const byCategory: Record<
    Exclude<TiuCategory, "ALL">,
    Array<() => GeneratedTiuQuestion>
  > = {
    DERET: [generateStepSeries, generateDualSeries],
    PERSEN: [generatePercentFraction],
    ALJABAR: [generateLinearAlgebra],
    CERITA: [generateProjectRatio, generateDiscountOrSpeed],
  };

  if (category !== "ALL") {
    const fn = pick(byCategory[category]);
    return fn();
  }

  const allGenerators = [
    generateStepSeries,
    generateDualSeries,
    generatePercentFraction,
    generateLinearAlgebra,
    generateProjectRatio,
    generateDiscountOrSpeed,
  ];
  return pick(allGenerators)();
}
