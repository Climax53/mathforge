// 50 calculator definitions for CalcHub
// Each calculator: { id, name, category, keywords, description, inputs, compute }
// inputs: [{ id, label, type: 'number'|'select'|'text'|'date', default, step?, options? }]
// compute(values) -> string (result) or { text, error }

const fmt = (n, d = 2) => {
  if (!isFinite(n)) return '—';
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 });
};

const money = (n) => '$' + fmt(n, 2);

const CALCULATORS = [
  // ============ FINANCE (10) ============
  {
    id: 'loan-payment',
    name: 'Loan Payment',
    category: 'Finance',
    keywords: ['loan', 'monthly payment', 'amortization', 'car loan'],
    description: 'Calculate the monthly payment for a fixed-rate loan.',
    inputs: [
      { id: 'principal', label: 'Loan Amount ($)', type: 'number', default: 20000 },
      { id: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 6, step: 0.01 },
      { id: 'years', label: 'Term (years)', type: 'number', default: 5 },
    ],
    compute: ({ principal, rate, years }) => {
      const r = rate / 100 / 12;
      const n = years * 12;
      const pmt = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
      const total = pmt * n;
      return `Monthly payment: ${money(pmt)}\nTotal paid: ${money(total)}\nTotal interest: ${money(total - principal)}`;
    },
  },
  {
    id: 'mortgage',
    name: 'Mortgage Calculator',
    category: 'Finance',
    keywords: ['mortgage', 'home loan', 'house payment'],
    description: 'Estimate monthly mortgage payments including taxes and insurance.',
    inputs: [
      { id: 'price', label: 'Home Price ($)', type: 'number', default: 400000 },
      { id: 'down', label: 'Down Payment ($)', type: 'number', default: 80000 },
      { id: 'rate', label: 'Rate (%)', type: 'number', default: 7, step: 0.01 },
      { id: 'years', label: 'Term (years)', type: 'number', default: 30 },
      { id: 'tax', label: 'Annual Property Tax ($)', type: 'number', default: 4800 },
      { id: 'ins', label: 'Annual Insurance ($)', type: 'number', default: 1200 },
    ],
    compute: ({ price, down, rate, years, tax, ins }) => {
      const p = price - down;
      const r = rate / 100 / 12;
      const n = years * 12;
      const pi = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
      const monthly = pi + tax / 12 + ins / 12;
      return `Principal + Interest: ${money(pi)}\nTotal monthly (PITI): ${money(monthly)}\nLoan amount: ${money(p)}`;
    },
  },
  {
    id: 'compound-interest',
    name: 'Compound Interest',
    category: 'Finance',
    keywords: ['compound', 'investment growth', 'future value'],
    description: 'Projected growth of an investment with compound interest.',
    inputs: [
      { id: 'principal', label: 'Starting Amount ($)', type: 'number', default: 1000 },
      { id: 'contrib', label: 'Monthly Contribution ($)', type: 'number', default: 100 },
      { id: 'rate', label: 'Annual Rate (%)', type: 'number', default: 7, step: 0.01 },
      { id: 'years', label: 'Years', type: 'number', default: 20 },
    ],
    compute: ({ principal, contrib, rate, years }) => {
      const r = rate / 100 / 12;
      const n = years * 12;
      const fvP = principal * Math.pow(1 + r, n);
      const fvC = r === 0 ? contrib * n : contrib * ((Math.pow(1 + r, n) - 1) / r);
      const fv = fvP + fvC;
      const contributed = principal + contrib * n;
      return `Future value: ${money(fv)}\nTotal contributed: ${money(contributed)}\nInterest earned: ${money(fv - contributed)}`;
    },
  },
  {
    id: 'simple-interest',
    name: 'Simple Interest',
    category: 'Finance',
    keywords: ['simple interest'],
    description: 'Calculate simple (non-compounding) interest.',
    inputs: [
      { id: 'principal', label: 'Principal ($)', type: 'number', default: 5000 },
      { id: 'rate', label: 'Annual Rate (%)', type: 'number', default: 5, step: 0.01 },
      { id: 'years', label: 'Years', type: 'number', default: 3 },
    ],
    compute: ({ principal, rate, years }) => {
      const interest = (principal * rate * years) / 100;
      return `Interest: ${money(interest)}\nTotal: ${money(principal + interest)}`;
    },
  },
  {
    id: 'savings-goal',
    name: 'Savings Goal',
    category: 'Finance',
    keywords: ['savings', 'goal', 'target'],
    description: 'How much to save per month to reach a goal.',
    inputs: [
      { id: 'goal', label: 'Goal Amount ($)', type: 'number', default: 10000 },
      { id: 'current', label: 'Current Savings ($)', type: 'number', default: 0 },
      { id: 'rate', label: 'Annual Rate (%)', type: 'number', default: 4, step: 0.01 },
      { id: 'months', label: 'Months to save', type: 'number', default: 24 },
    ],
    compute: ({ goal, current, rate, months }) => {
      const r = rate / 100 / 12;
      const fvCurrent = current * Math.pow(1 + r, months);
      const needed = goal - fvCurrent;
      const pmt = r === 0 ? needed / months : needed / ((Math.pow(1 + r, months) - 1) / r);
      return `Save per month: ${money(Math.max(0, pmt))}\n(Current will grow to ${money(fvCurrent)})`;
    },
  },
  {
    id: 'credit-card-payoff',
    name: 'Credit Card Payoff',
    category: 'Finance',
    keywords: ['credit card', 'debt', 'payoff'],
    description: 'How long to pay off a credit card balance.',
    inputs: [
      { id: 'balance', label: 'Balance ($)', type: 'number', default: 3000 },
      { id: 'apr', label: 'APR (%)', type: 'number', default: 22, step: 0.01 },
      { id: 'payment', label: 'Monthly Payment ($)', type: 'number', default: 150 },
    ],
    compute: ({ balance, apr, payment }) => {
      const r = apr / 100 / 12;
      if (payment <= balance * r) return { error: 'Payment too low — balance will grow. Increase payment.' };
      const months = Math.log(payment / (payment - balance * r)) / Math.log(1 + r);
      const totalPaid = payment * months;
      return `Payoff: ${Math.ceil(months)} months (~${(months / 12).toFixed(1)} years)\nTotal paid: ${money(totalPaid)}\nInterest: ${money(totalPaid - balance)}`;
    },
  },
  {
    id: 'tip',
    name: 'Tip Calculator',
    category: 'Finance',
    keywords: ['tip', 'gratuity', 'restaurant'],
    description: 'Calculate tip and split the bill.',
    inputs: [
      { id: 'bill', label: 'Bill Amount ($)', type: 'number', default: 50 },
      { id: 'percent', label: 'Tip %', type: 'number', default: 18 },
      { id: 'people', label: 'Split by', type: 'number', default: 1 },
    ],
    compute: ({ bill, percent, people }) => {
      const tip = (bill * percent) / 100;
      const total = bill + tip;
      return `Tip: ${money(tip)}\nTotal: ${money(total)}\nPer person: ${money(total / Math.max(1, people))}`;
    },
  },
  {
    id: 'sales-tax',
    name: 'Sales Tax',
    category: 'Finance',
    keywords: ['tax', 'sales tax', 'vat'],
    description: 'Add sales tax to a price.',
    inputs: [
      { id: 'price', label: 'Price ($)', type: 'number', default: 100 },
      { id: 'rate', label: 'Tax Rate (%)', type: 'number', default: 8.25, step: 0.01 },
    ],
    compute: ({ price, rate }) => {
      const tax = (price * rate) / 100;
      return `Tax: ${money(tax)}\nTotal: ${money(price + tax)}`;
    },
  },
  {
    id: 'discount',
    name: 'Discount Calculator',
    category: 'Finance',
    keywords: ['discount', 'sale', 'percent off'],
    description: 'Final price after a percentage discount.',
    inputs: [
      { id: 'price', label: 'Original Price ($)', type: 'number', default: 80 },
      { id: 'percent', label: 'Discount %', type: 'number', default: 25 },
    ],
    compute: ({ price, percent }) => {
      const saved = (price * percent) / 100;
      return `Savings: ${money(saved)}\nFinal price: ${money(price - saved)}`;
    },
  },
  {
    id: 'roi',
    name: 'Return on Investment',
    category: 'Finance',
    keywords: ['roi', 'return', 'investment'],
    description: 'Calculate ROI percentage and annualized return.',
    inputs: [
      { id: 'initial', label: 'Initial Investment ($)', type: 'number', default: 1000 },
      { id: 'final', label: 'Final Value ($)', type: 'number', default: 1500 },
      { id: 'years', label: 'Years Held', type: 'number', default: 3, step: 0.1 },
    ],
    compute: ({ initial, final, years }) => {
      const roi = ((final - initial) / initial) * 100;
      const annualized = (Math.pow(final / initial, 1 / years) - 1) * 100;
      return `ROI: ${fmt(roi, 2)}%\nAnnualized: ${fmt(annualized, 2)}%\nProfit: ${money(final - initial)}`;
    },
  },

  // ============ HEALTH (8) ============
  {
    id: 'bmi',
    name: 'BMI Calculator',
    category: 'Health',
    keywords: ['bmi', 'body mass index', 'weight'],
    description: 'Body Mass Index using metric or imperial units.',
    inputs: [
      { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg/cm)' }, { value: 'imperial', label: 'Imperial (lb/in)' }] },
      { id: 'weight', label: 'Weight', type: 'number', default: 70 },
      { id: 'height', label: 'Height', type: 'number', default: 170 },
    ],
    compute: ({ units, weight, height }) => {
      let bmi;
      if (units === 'metric') bmi = weight / Math.pow(height / 100, 2);
      else bmi = (703 * weight) / (height * height);
      let cat = 'Normal';
      if (bmi < 18.5) cat = 'Underweight';
      else if (bmi < 25) cat = 'Normal';
      else if (bmi < 30) cat = 'Overweight';
      else cat = 'Obese';
      return `BMI: ${fmt(bmi, 1)}\nCategory: ${cat}`;
    },
  },
  {
    id: 'bmr',
    name: 'BMR (Basal Metabolic Rate)',
    category: 'Health',
    keywords: ['bmr', 'metabolism', 'calories at rest'],
    description: 'Calories your body burns at rest (Mifflin-St Jeor).',
    inputs: [
      { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { id: 'weight', label: 'Weight (kg)', type: 'number', default: 70 },
      { id: 'height', label: 'Height (cm)', type: 'number', default: 170 },
      { id: 'age', label: 'Age (years)', type: 'number', default: 30 },
    ],
    compute: ({ sex, weight, height, age }) => {
      const base = 10 * weight + 6.25 * height - 5 * age;
      const bmr = sex === 'male' ? base + 5 : base - 161;
      return `BMR: ${fmt(bmr, 0)} calories/day`;
    },
  },
  {
    id: 'tdee',
    name: 'Calorie Needs (TDEE)',
    category: 'Health',
    keywords: ['calories', 'tdee', 'daily needs', 'maintenance'],
    description: 'Total daily energy expenditure based on activity level.',
    inputs: [
      { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { id: 'weight', label: 'Weight (kg)', type: 'number', default: 70 },
      { id: 'height', label: 'Height (cm)', type: 'number', default: 170 },
      { id: 'age', label: 'Age', type: 'number', default: 30 },
      { id: 'activity', label: 'Activity Level', type: 'select', default: '1.55', options: [
        { value: '1.2', label: 'Sedentary' },
        { value: '1.375', label: 'Lightly active' },
        { value: '1.55', label: 'Moderately active' },
        { value: '1.725', label: 'Very active' },
        { value: '1.9', label: 'Athlete' },
      ] },
    ],
    compute: ({ sex, weight, height, age, activity }) => {
      const base = 10 * weight + 6.25 * height - 5 * age;
      const bmr = sex === 'male' ? base + 5 : base - 161;
      const tdee = bmr * parseFloat(activity);
      return `TDEE: ${fmt(tdee, 0)} cal/day\nLose weight: ${fmt(tdee - 500, 0)} cal\nGain weight: ${fmt(tdee + 500, 0)} cal`;
    },
  },
  {
    id: 'body-fat',
    name: 'Body Fat % (Navy)',
    category: 'Health',
    keywords: ['body fat', 'navy method'],
    description: 'Estimated body fat using the US Navy method.',
    inputs: [
      { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { id: 'height', label: 'Height (cm)', type: 'number', default: 175 },
      { id: 'neck', label: 'Neck (cm)', type: 'number', default: 38 },
      { id: 'waist', label: 'Waist (cm)', type: 'number', default: 85 },
      { id: 'hip', label: 'Hip (cm, women only)', type: 'number', default: 95 },
    ],
    compute: ({ sex, height, neck, waist, hip }) => {
      let bf;
      if (sex === 'male') {
        bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
      } else {
        bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(height)) - 450;
      }
      return `Body Fat: ${fmt(bf, 1)}%`;
    },
  },
  {
    id: 'ideal-weight',
    name: 'Ideal Weight',
    category: 'Health',
    keywords: ['ideal weight', 'healthy weight'],
    description: 'Estimated ideal body weight (Devine formula).',
    inputs: [
      { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { id: 'height', label: 'Height (cm)', type: 'number', default: 175 },
    ],
    compute: ({ sex, height }) => {
      const inches = height / 2.54;
      const over60 = Math.max(0, inches - 60);
      const kg = sex === 'male' ? 50 + 2.3 * over60 : 45.5 + 2.3 * over60;
      return `Ideal weight: ${fmt(kg, 1)} kg (${fmt(kg * 2.20462, 1)} lb)`;
    },
  },
  {
    id: 'water-intake',
    name: 'Daily Water Intake',
    category: 'Health',
    keywords: ['water', 'hydration'],
    description: 'Recommended daily water intake.',
    inputs: [
      { id: 'weight', label: 'Weight (kg)', type: 'number', default: 70 },
      { id: 'exercise', label: 'Exercise (minutes/day)', type: 'number', default: 30 },
    ],
    compute: ({ weight, exercise }) => {
      const base = weight * 35; // ml per kg
      const extra = (exercise / 30) * 350;
      const ml = base + extra;
      return `Daily water: ${fmt(ml / 1000, 2)} L (${fmt(ml / 240, 1)} cups)`;
    },
  },
  {
    id: 'heart-rate',
    name: 'Heart Rate Zones',
    category: 'Health',
    keywords: ['heart rate', 'zones', 'cardio'],
    description: 'Target heart rate zones based on age.',
    inputs: [{ id: 'age', label: 'Age', type: 'number', default: 30 }],
    compute: ({ age }) => {
      const max = 220 - age;
      const z = (p) => `${fmt(max * p, 0)} bpm`;
      return `Max HR: ${max} bpm\nZ1 (50-60%): ${z(0.5)}–${z(0.6)}\nZ2 (60-70%): ${z(0.6)}–${z(0.7)}\nZ3 (70-80%): ${z(0.7)}–${z(0.8)}\nZ4 (80-90%): ${z(0.8)}–${z(0.9)}\nZ5 (90-100%): ${z(0.9)}–${z(1.0)}`;
    },
  },
  {
    id: 'macros',
    name: 'Macronutrient Split',
    category: 'Health',
    keywords: ['macros', 'protein', 'carbs', 'fat'],
    description: 'Split daily calories into protein/carbs/fat.',
    inputs: [
      { id: 'calories', label: 'Daily Calories', type: 'number', default: 2000 },
      { id: 'protein', label: 'Protein %', type: 'number', default: 30 },
      { id: 'carbs', label: 'Carbs %', type: 'number', default: 40 },
      { id: 'fat', label: 'Fat %', type: 'number', default: 30 },
    ],
    compute: ({ calories, protein, carbs, fat }) => {
      if (Math.abs(protein + carbs + fat - 100) > 0.1) return { error: 'Percentages must sum to 100.' };
      const p = (calories * protein) / 100 / 4;
      const c = (calories * carbs) / 100 / 4;
      const f = (calories * fat) / 100 / 9;
      return `Protein: ${fmt(p, 0)} g\nCarbs: ${fmt(c, 0)} g\nFat: ${fmt(f, 0)} g`;
    },
  },

  // ============ CONVERSIONS (12) ============
  {
    id: 'length',
    name: 'Length Converter',
    category: 'Conversions',
    keywords: ['length', 'meters', 'feet', 'inches', 'miles', 'km', 'distance'],
    description: 'Convert between meters, feet, inches, km, miles.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'm', options: [
        { value: 'mm', label: 'Millimeters' }, { value: 'cm', label: 'Centimeters' },
        { value: 'm', label: 'Meters' }, { value: 'km', label: 'Kilometers' },
        { value: 'in', label: 'Inches' }, { value: 'ft', label: 'Feet' },
        { value: 'yd', label: 'Yards' }, { value: 'mi', label: 'Miles' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toM = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
      const m = value * toM[from];
      return `${fmt(m / toM.mm, 2)} mm\n${fmt(m / toM.cm, 2)} cm\n${fmt(m, 4)} m\n${fmt(m / toM.km, 6)} km\n${fmt(m / toM.in, 3)} in\n${fmt(m / toM.ft, 3)} ft\n${fmt(m / toM.yd, 3)} yd\n${fmt(m / toM.mi, 6)} mi`;
    },
  },
  {
    id: 'weight',
    name: 'Weight Converter',
    category: 'Conversions',
    keywords: ['weight', 'mass', 'kg', 'lbs', 'pounds', 'ounces', 'lbs to kg'],
    description: 'Convert between kilograms, pounds, ounces, grams.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'kg', options: [
        { value: 'mg', label: 'Milligrams' }, { value: 'g', label: 'Grams' },
        { value: 'kg', label: 'Kilograms' }, { value: 'oz', label: 'Ounces' },
        { value: 'lb', label: 'Pounds' }, { value: 'ton', label: 'Metric Tons' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toKg = { mg: 1e-6, g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592, ton: 1000 };
      const kg = value * toKg[from];
      return `${fmt(kg / toKg.mg, 0)} mg\n${fmt(kg / toKg.g, 3)} g\n${fmt(kg, 4)} kg\n${fmt(kg / toKg.oz, 3)} oz\n${fmt(kg / toKg.lb, 3)} lb\n${fmt(kg / toKg.ton, 6)} tonnes`;
    },
  },
  {
    id: 'temperature',
    name: 'Temperature Converter',
    category: 'Conversions',
    keywords: ['temperature', 'celsius', 'fahrenheit', 'kelvin', 'c to f'],
    description: 'Convert between Celsius, Fahrenheit, and Kelvin.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 100 },
      { id: 'from', label: 'From', type: 'select', default: 'C', options: [
        { value: 'C', label: 'Celsius' }, { value: 'F', label: 'Fahrenheit' }, { value: 'K', label: 'Kelvin' },
      ] },
    ],
    compute: ({ value, from }) => {
      let c;
      if (from === 'C') c = value;
      else if (from === 'F') c = (value - 32) * 5 / 9;
      else c = value - 273.15;
      return `${fmt(c, 2)} °C\n${fmt(c * 9 / 5 + 32, 2)} °F\n${fmt(c + 273.15, 2)} K`;
    },
  },
  {
    id: 'volume',
    name: 'Volume Converter',
    category: 'Conversions',
    keywords: ['volume', 'liters', 'gallons', 'ml', 'cups'],
    description: 'Convert between liters, gallons, ml, cups.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'L', options: [
        { value: 'ml', label: 'Milliliters' }, { value: 'L', label: 'Liters' },
        { value: 'tsp', label: 'Teaspoons (US)' }, { value: 'tbsp', label: 'Tablespoons (US)' },
        { value: 'cup', label: 'Cups (US)' }, { value: 'pt', label: 'Pints (US)' },
        { value: 'qt', label: 'Quarts (US)' }, { value: 'gal', label: 'Gallons (US)' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toL = { ml: 0.001, L: 1, tsp: 0.00492892, tbsp: 0.0147868, cup: 0.236588, pt: 0.473176, qt: 0.946353, gal: 3.78541 };
      const l = value * toL[from];
      return `${fmt(l / toL.ml, 2)} ml\n${fmt(l, 4)} L\n${fmt(l / toL.cup, 3)} cups\n${fmt(l / toL.pt, 3)} pints\n${fmt(l / toL.qt, 3)} quarts\n${fmt(l / toL.gal, 4)} gallons`;
    },
  },
  {
    id: 'area',
    name: 'Area Converter',
    category: 'Conversions',
    keywords: ['area', 'square feet', 'square meters', 'acres'],
    description: 'Convert between m², ft², acres, hectares.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'm2', options: [
        { value: 'm2', label: 'Square Meters' }, { value: 'ft2', label: 'Square Feet' },
        { value: 'km2', label: 'Square Km' }, { value: 'mi2', label: 'Square Miles' },
        { value: 'acre', label: 'Acres' }, { value: 'ha', label: 'Hectares' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toM2 = { m2: 1, ft2: 0.092903, km2: 1e6, mi2: 2589988.11, acre: 4046.86, ha: 10000 };
      const m2 = value * toM2[from];
      return `${fmt(m2, 3)} m²\n${fmt(m2 / toM2.ft2, 2)} ft²\n${fmt(m2 / toM2.acre, 4)} acres\n${fmt(m2 / toM2.ha, 4)} hectares`;
    },
  },
  {
    id: 'speed',
    name: 'Speed Converter',
    category: 'Conversions',
    keywords: ['speed', 'mph', 'kph', 'knots'],
    description: 'Convert speed between mph, km/h, m/s, knots.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 60 },
      { id: 'from', label: 'From', type: 'select', default: 'mph', options: [
        { value: 'mph', label: 'Miles per hour' }, { value: 'kph', label: 'Kilometers per hour' },
        { value: 'ms', label: 'Meters per second' }, { value: 'kn', label: 'Knots' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toMs = { mph: 0.44704, kph: 0.277778, ms: 1, kn: 0.514444 };
      const ms = value * toMs[from];
      return `${fmt(ms / toMs.mph, 2)} mph\n${fmt(ms / toMs.kph, 2)} km/h\n${fmt(ms, 3)} m/s\n${fmt(ms / toMs.kn, 2)} knots`;
    },
  },
  {
    id: 'energy',
    name: 'Energy Converter',
    category: 'Conversions',
    keywords: ['energy', 'joules', 'calories', 'kwh'],
    description: 'Convert between joules, calories, kWh, BTU.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'kWh', options: [
        { value: 'J', label: 'Joules' }, { value: 'kJ', label: 'Kilojoules' },
        { value: 'cal', label: 'Calories' }, { value: 'kcal', label: 'Kilocalories' },
        { value: 'Wh', label: 'Watt-hours' }, { value: 'kWh', label: 'Kilowatt-hours' },
        { value: 'BTU', label: 'BTU' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toJ = { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6, BTU: 1055.06 };
      const j = value * toJ[from];
      return `${fmt(j, 2)} J\n${fmt(j / toJ.kJ, 3)} kJ\n${fmt(j / toJ.kcal, 3)} kcal\n${fmt(j / toJ.kWh, 6)} kWh\n${fmt(j / toJ.BTU, 4)} BTU`;
    },
  },
  {
    id: 'pressure',
    name: 'Pressure Converter',
    category: 'Conversions',
    keywords: ['pressure', 'psi', 'bar', 'pascal', 'atm'],
    description: 'Convert pressure units.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'atm', options: [
        { value: 'Pa', label: 'Pascals' }, { value: 'kPa', label: 'Kilopascals' },
        { value: 'bar', label: 'Bar' }, { value: 'psi', label: 'PSI' },
        { value: 'atm', label: 'Atmospheres' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toPa = { Pa: 1, kPa: 1000, bar: 1e5, psi: 6894.76, atm: 101325 };
      const pa = value * toPa[from];
      return `${fmt(pa, 2)} Pa\n${fmt(pa / toPa.kPa, 3)} kPa\n${fmt(pa / toPa.bar, 4)} bar\n${fmt(pa / toPa.psi, 3)} psi\n${fmt(pa / toPa.atm, 4)} atm`;
    },
  },
  {
    id: 'time-units',
    name: 'Time Units Converter',
    category: 'Conversions',
    keywords: ['time', 'seconds', 'minutes', 'hours', 'days'],
    description: 'Convert between seconds, minutes, hours, days, weeks.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'h', options: [
        { value: 'ms', label: 'Milliseconds' }, { value: 's', label: 'Seconds' },
        { value: 'min', label: 'Minutes' }, { value: 'h', label: 'Hours' },
        { value: 'd', label: 'Days' }, { value: 'wk', label: 'Weeks' }, { value: 'y', label: 'Years' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toS = { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400, wk: 604800, y: 31557600 };
      const s = value * toS[from];
      return `${fmt(s / toS.ms, 0)} ms\n${fmt(s, 3)} s\n${fmt(s / toS.min, 4)} min\n${fmt(s / toS.h, 4)} hours\n${fmt(s / toS.d, 5)} days\n${fmt(s / toS.wk, 5)} weeks\n${fmt(s / toS.y, 6)} years`;
    },
  },
  {
    id: 'data-storage',
    name: 'Data Storage Converter',
    category: 'Conversions',
    keywords: ['data', 'bytes', 'mb', 'gb', 'storage'],
    description: 'Convert bytes, KB, MB, GB, TB.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 1 },
      { id: 'from', label: 'From', type: 'select', default: 'GB', options: [
        { value: 'B', label: 'Bytes' }, { value: 'KB', label: 'Kilobytes' },
        { value: 'MB', label: 'Megabytes' }, { value: 'GB', label: 'Gigabytes' },
        { value: 'TB', label: 'Terabytes' }, { value: 'PB', label: 'Petabytes' },
      ] },
    ],
    compute: ({ value, from }) => {
      const toB = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, PB: 1024 ** 5 };
      const b = value * toB[from];
      return `${fmt(b, 0)} B\n${fmt(b / toB.KB, 2)} KB\n${fmt(b / toB.MB, 3)} MB\n${fmt(b / toB.GB, 4)} GB\n${fmt(b / toB.TB, 6)} TB`;
    },
  },
  {
    id: 'currency',
    name: 'Currency Converter',
    category: 'Conversions',
    keywords: ['currency', 'usd', 'eur', 'exchange'],
    description: 'Convert currencies (approx static rates, update manually).',
    inputs: [
      { id: 'amount', label: 'Amount', type: 'number', default: 100 },
      { id: 'from', label: 'From', type: 'select', default: 'USD', options: [
        { value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }, { value: 'GBP', label: 'GBP' },
        { value: 'JPY', label: 'JPY' }, { value: 'CAD', label: 'CAD' }, { value: 'AUD', label: 'AUD' },
        { value: 'CHF', label: 'CHF' }, { value: 'CNY', label: 'CNY' }, { value: 'INR', label: 'INR' },
      ] },
    ],
    compute: ({ amount, from }) => {
      // Approximate rates vs USD (static — for demo)
      const toUSD = { USD: 1, EUR: 1.08, GBP: 1.27, JPY: 0.0067, CAD: 0.74, AUD: 0.66, CHF: 1.12, CNY: 0.14, INR: 0.012 };
      const usd = amount * toUSD[from];
      const out = Object.keys(toUSD).map(c => `${c}: ${fmt(usd / toUSD[c], 2)}`).join('\n');
      return `${out}\n\n(Static approximate rates)`;
    },
  },
  {
    id: 'fuel-economy',
    name: 'Fuel Economy Converter',
    category: 'Conversions',
    keywords: ['mpg', 'l/100km', 'fuel economy'],
    description: 'Convert between MPG and L/100km.',
    inputs: [
      { id: 'value', label: 'Value', type: 'number', default: 30 },
      { id: 'from', label: 'From', type: 'select', default: 'mpg', options: [
        { value: 'mpg', label: 'MPG (US)' }, { value: 'mpgUK', label: 'MPG (UK)' },
        { value: 'lkm', label: 'L/100km' }, { value: 'kml', label: 'km/L' },
      ] },
    ],
    compute: ({ value, from }) => {
      let lkm;
      if (from === 'mpg') lkm = 235.215 / value;
      else if (from === 'mpgUK') lkm = 282.481 / value;
      else if (from === 'lkm') lkm = value;
      else lkm = 100 / value;
      return `${fmt(235.215 / lkm, 2)} MPG (US)\n${fmt(282.481 / lkm, 2)} MPG (UK)\n${fmt(lkm, 2)} L/100km\n${fmt(100 / lkm, 2)} km/L`;
    },
  },

  // ============ TIME & SCHEDULING (6) ============
  {
    id: 'date-diff',
    name: 'Date Difference',
    category: 'Time',
    keywords: ['date difference', 'days between'],
    description: 'Days, weeks, months between two dates.',
    inputs: [
      { id: 'start', label: 'Start Date', type: 'date', default: new Date().toISOString().slice(0, 10) },
      { id: 'end', label: 'End Date', type: 'date', default: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) },
    ],
    compute: ({ start, end }) => {
      const s = new Date(start), e = new Date(end);
      if (isNaN(s) || isNaN(e)) return { error: 'Invalid date.' };
      const ms = e - s;
      const days = ms / 86400000;
      return `Days: ${fmt(days, 0)}\nWeeks: ${fmt(days / 7, 2)}\nMonths: ${fmt(days / 30.437, 2)}\nYears: ${fmt(days / 365.25, 3)}`;
    },
  },
  {
    id: 'date-add',
    name: 'Add/Subtract Days',
    category: 'Time',
    keywords: ['add days', 'date'],
    description: 'Add or subtract days from a date.',
    inputs: [
      { id: 'start', label: 'Start Date', type: 'date', default: new Date().toISOString().slice(0, 10) },
      { id: 'days', label: 'Days (negative to subtract)', type: 'number', default: 30 },
    ],
    compute: ({ start, days }) => {
      const d = new Date(start);
      if (isNaN(d)) return { error: 'Invalid date.' };
      d.setDate(d.getDate() + Number(days));
      return `Result: ${d.toDateString()}`;
    },
  },
  {
    id: 'age',
    name: 'Age Calculator',
    category: 'Time',
    keywords: ['age', 'birthday'],
    description: 'Calculate your age from a birth date.',
    inputs: [
      { id: 'birth', label: 'Birth Date', type: 'date', default: '1990-01-01' },
    ],
    compute: ({ birth }) => {
      const b = new Date(birth);
      if (isNaN(b)) return { error: 'Invalid date.' };
      const now = new Date();
      let y = now.getFullYear() - b.getFullYear();
      let m = now.getMonth() - b.getMonth();
      let d = now.getDate() - b.getDate();
      if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      const days = Math.floor((now - b) / 86400000);
      return `Age: ${y} years, ${m} months, ${d} days\nTotal days: ${fmt(days, 0)}`;
    },
  },
  {
    id: 'countdown',
    name: 'Countdown to Date',
    category: 'Time',
    keywords: ['countdown', 'days until'],
    description: 'Days/hours until a future date.',
    inputs: [
      { id: 'target', label: 'Target Date', type: 'date', default: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10) },
    ],
    compute: ({ target }) => {
      const t = new Date(target);
      if (isNaN(t)) return { error: 'Invalid date.' };
      const ms = t - new Date();
      if (ms < 0) return `Date has already passed (${fmt(-ms / 86400000, 0)} days ago).`;
      const days = Math.floor(ms / 86400000);
      const hours = Math.floor((ms % 86400000) / 3600000);
      return `${days} days, ${hours} hours until ${t.toDateString()}`;
    },
  },
  {
    id: 'timezone',
    name: 'Time Zone Converter',
    category: 'Time',
    keywords: ['timezone', 'time zone', 'utc'],
    description: 'Convert a time between UTC offsets.',
    inputs: [
      { id: 'time', label: 'Time (HH:MM, 24h)', type: 'text', default: '14:00' },
      { id: 'fromOffset', label: 'From UTC offset (hours)', type: 'number', default: 0, step: 0.5 },
      { id: 'toOffset', label: 'To UTC offset (hours)', type: 'number', default: -5, step: 0.5 },
    ],
    compute: ({ time, fromOffset, toOffset }) => {
      const match = /^(\d{1,2}):(\d{2})$/.exec(time);
      if (!match) return { error: 'Use HH:MM format.' };
      let mins = parseInt(match[1]) * 60 + parseInt(match[2]);
      mins += (Number(toOffset) - Number(fromOffset)) * 60;
      mins = ((mins % 1440) + 1440) % 1440;
      const h = String(Math.floor(mins / 60)).padStart(2, '0');
      const m = String(Math.floor(mins % 60)).padStart(2, '0');
      return `Target time: ${h}:${m}`;
    },
  },
  {
    id: 'work-hours',
    name: 'Work Hours Calculator',
    category: 'Time',
    keywords: ['work hours', 'timesheet', 'paycheck'],
    description: 'Total hours worked and pay for the day.',
    inputs: [
      { id: 'start', label: 'Start (HH:MM)', type: 'text', default: '09:00' },
      { id: 'end', label: 'End (HH:MM)', type: 'text', default: '17:30' },
      { id: 'breakMin', label: 'Break (minutes)', type: 'number', default: 30 },
      { id: 'rate', label: 'Hourly Rate ($)', type: 'number', default: 25 },
    ],
    compute: ({ start, end, breakMin, rate }) => {
      const parse = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t); return m ? +m[1] * 60 + +m[2] : null; };
      const s = parse(start), e = parse(end);
      if (s == null || e == null) return { error: 'Use HH:MM format.' };
      let mins = e - s - breakMin;
      if (mins < 0) mins += 24 * 60;
      const hours = mins / 60;
      return `Hours worked: ${fmt(hours, 2)}\nPay: ${money(hours * rate)}`;
    },
  },

  // ============ EVERYDAY MATH & UTILITIES (14) ============
  {
    id: 'percentage',
    name: 'Percentage Calculator',
    category: 'Math',
    keywords: ['percentage', 'percent of'],
    description: 'What is X% of Y?',
    inputs: [
      { id: 'percent', label: 'Percent (%)', type: 'number', default: 20 },
      { id: 'of', label: 'Of Value', type: 'number', default: 250 },
    ],
    compute: ({ percent, of }) => `${percent}% of ${of} = ${fmt((percent * of) / 100, 4)}`,
  },
  {
    id: 'percent-change',
    name: 'Percentage Change',
    category: 'Math',
    keywords: ['percent change', 'increase', 'decrease'],
    description: 'Percent change between two numbers.',
    inputs: [
      { id: 'old', label: 'Old Value', type: 'number', default: 100 },
      { id: 'new', label: 'New Value', type: 'number', default: 120 },
    ],
    compute: (v) => {
      const change = ((v.new - v.old) / v.old) * 100;
      return `Change: ${fmt(change, 2)}%\n(${change >= 0 ? 'increase' : 'decrease'} of ${fmt(Math.abs(v.new - v.old), 2)})`;
    },
  },
  {
    id: 'fraction-decimal',
    name: 'Fraction ↔ Decimal',
    category: 'Math',
    keywords: ['fraction', 'decimal'],
    description: 'Convert a fraction to decimal.',
    inputs: [
      { id: 'num', label: 'Numerator', type: 'number', default: 3 },
      { id: 'den', label: 'Denominator', type: 'number', default: 8 },
    ],
    compute: ({ num, den }) => {
      if (den === 0) return { error: 'Denominator cannot be zero.' };
      return `${num}/${den} = ${fmt(num / den, 8)}`;
    },
  },
  {
    id: 'gcd-lcm',
    name: 'GCD & LCM',
    category: 'Math',
    keywords: ['gcd', 'lcm', 'greatest common divisor'],
    description: 'Find GCD and LCM of two integers.',
    inputs: [
      { id: 'a', label: 'A', type: 'number', default: 24 },
      { id: 'b', label: 'B', type: 'number', default: 36 },
    ],
    compute: ({ a, b }) => {
      a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
      const gcd = (x, y) => y === 0 ? x : gcd(y, x % y);
      const g = gcd(a, b);
      const l = (a * b) / g;
      return `GCD: ${g}\nLCM: ${l}`;
    },
  },
  {
    id: 'quadratic',
    name: 'Quadratic Equation',
    category: 'Math',
    keywords: ['quadratic', 'ax2+bx+c'],
    description: 'Solve ax² + bx + c = 0.',
    inputs: [
      { id: 'a', label: 'a', type: 'number', default: 1 },
      { id: 'b', label: 'b', type: 'number', default: -3 },
      { id: 'c', label: 'c', type: 'number', default: 2 },
    ],
    compute: ({ a, b, c }) => {
      if (a === 0) return { error: '"a" cannot be zero for a quadratic.' };
      const disc = b * b - 4 * a * c;
      if (disc < 0) {
        const re = -b / (2 * a), im = Math.sqrt(-disc) / (2 * a);
        return `Complex roots:\nx₁ = ${fmt(re, 4)} + ${fmt(im, 4)}i\nx₂ = ${fmt(re, 4)} - ${fmt(im, 4)}i`;
      }
      const sq = Math.sqrt(disc);
      return `x₁ = ${fmt((-b + sq) / (2 * a), 6)}\nx₂ = ${fmt((-b - sq) / (2 * a), 6)}`;
    },
  },
  {
    id: 'triangle',
    name: 'Triangle (Area & Hypotenuse)',
    category: 'Math',
    keywords: ['triangle', 'pythagorean', 'hypotenuse'],
    description: 'Right triangle area and hypotenuse from two sides.',
    inputs: [
      { id: 'a', label: 'Side a', type: 'number', default: 3 },
      { id: 'b', label: 'Side b', type: 'number', default: 4 },
    ],
    compute: ({ a, b }) => {
      const c = Math.sqrt(a * a + b * b);
      const area = (a * b) / 2;
      return `Hypotenuse: ${fmt(c, 4)}\nArea: ${fmt(area, 4)}\nPerimeter: ${fmt(a + b + c, 4)}`;
    },
  },
  {
    id: 'circle',
    name: 'Circle (Area & Circumference)',
    category: 'Math',
    keywords: ['circle', 'area', 'circumference', 'radius'],
    description: 'Area and circumference of a circle.',
    inputs: [{ id: 'r', label: 'Radius', type: 'number', default: 5 }],
    compute: ({ r }) => `Area: ${fmt(Math.PI * r * r, 4)}\nCircumference: ${fmt(2 * Math.PI * r, 4)}\nDiameter: ${fmt(2 * r, 4)}`,
  },
  {
    id: 'rectangle',
    name: 'Rectangle Area',
    category: 'Math',
    keywords: ['rectangle', 'area', 'perimeter'],
    description: 'Area, perimeter, and diagonal of a rectangle.',
    inputs: [
      { id: 'w', label: 'Width', type: 'number', default: 10 },
      { id: 'h', label: 'Height', type: 'number', default: 6 },
    ],
    compute: ({ w, h }) => `Area: ${fmt(w * h, 4)}\nPerimeter: ${fmt(2 * (w + h), 4)}\nDiagonal: ${fmt(Math.sqrt(w * w + h * h), 4)}`,
  },
  {
    id: 'average',
    name: 'Average / Mean',
    category: 'Math',
    keywords: ['average', 'mean', 'median'],
    description: 'Mean, median, sum of a list of numbers.',
    inputs: [
      { id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '5, 10, 15, 20, 25' },
    ],
    compute: ({ nums }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (arr.length === 0) return { error: 'Enter at least one number.' };
      const sum = arr.reduce((a, b) => a + b, 0);
      const mean = sum / arr.length;
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      return `Count: ${arr.length}\nSum: ${fmt(sum, 4)}\nMean: ${fmt(mean, 4)}\nMedian: ${fmt(median, 4)}\nMin: ${fmt(sorted[0], 4)}\nMax: ${fmt(sorted[sorted.length - 1], 4)}`;
    },
  },
  {
    id: 'random',
    name: 'Random Number Generator',
    category: 'Math',
    keywords: ['random', 'dice'],
    description: 'Random integer in a range.',
    inputs: [
      { id: 'min', label: 'Min', type: 'number', default: 1 },
      { id: 'max', label: 'Max', type: 'number', default: 100 },
      { id: 'count', label: 'How many', type: 'number', default: 1 },
    ],
    compute: ({ min, max, count }) => {
      const lo = Math.ceil(Math.min(min, max)), hi = Math.floor(Math.max(min, max));
      const n = Math.max(1, Math.min(100, Math.round(count)));
      const out = [];
      for (let i = 0; i < n; i++) out.push(Math.floor(Math.random() * (hi - lo + 1)) + lo);
      return out.join(', ');
    },
  },
  {
    id: 'password',
    name: 'Password Generator',
    category: 'Math',
    keywords: ['password', 'random password'],
    description: 'Generate a secure random password.',
    inputs: [
      { id: 'length', label: 'Length', type: 'number', default: 16 },
      { id: 'symbols', label: 'Include symbols', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
    ],
    compute: ({ length, symbols }) => {
      const lower = 'abcdefghijklmnopqrstuvwxyz';
      const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const nums = '0123456789';
      const syms = '!@#$%^&*()-_=+[]{};:,.<>?';
      let pool = lower + upper + nums + (symbols === 'yes' ? syms : '');
      const n = Math.max(4, Math.min(128, Math.round(length)));
      let out = '';
      const arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      for (let i = 0; i < n; i++) out += pool[arr[i] % pool.length];
      return out;
    },
  },
  {
    id: 'paint',
    name: 'Paint Calculator',
    category: 'Math',
    keywords: ['paint', 'room', 'coverage'],
    description: 'Gallons of paint needed for a room.',
    inputs: [
      { id: 'length', label: 'Room length (ft)', type: 'number', default: 12 },
      { id: 'width', label: 'Room width (ft)', type: 'number', default: 10 },
      { id: 'height', label: 'Wall height (ft)', type: 'number', default: 8 },
      { id: 'coats', label: 'Coats', type: 'number', default: 2 },
      { id: 'coverage', label: 'Coverage per gal (ft²)', type: 'number', default: 350 },
    ],
    compute: ({ length, width, height, coats, coverage }) => {
      const wallArea = 2 * (length + width) * height;
      const needed = (wallArea * coats) / coverage;
      return `Wall area: ${fmt(wallArea, 0)} ft²\nPaint needed: ${fmt(needed, 2)} gallons\nBuy: ${Math.ceil(needed)} gallons`;
    },
  },
  {
    id: 'concrete',
    name: 'Concrete Calculator',
    category: 'Math',
    keywords: ['concrete', 'slab', 'yards'],
    description: 'Cubic yards of concrete for a slab.',
    inputs: [
      { id: 'length', label: 'Length (ft)', type: 'number', default: 10 },
      { id: 'width', label: 'Width (ft)', type: 'number', default: 10 },
      { id: 'thickness', label: 'Thickness (in)', type: 'number', default: 4 },
    ],
    compute: ({ length, width, thickness }) => {
      const cubicFt = length * width * (thickness / 12);
      const cubicYd = cubicFt / 27;
      return `Volume: ${fmt(cubicFt, 2)} ft³\nConcrete: ${fmt(cubicYd, 2)} yd³\n(+ 10% waste: ${fmt(cubicYd * 1.1, 2)} yd³)`;
    },
  },
  {
    id: 'fuel-cost',
    name: 'Trip Fuel Cost',
    category: 'Math',
    keywords: ['fuel cost', 'trip', 'gas'],
    description: 'Cost of fuel for a road trip.',
    inputs: [
      { id: 'distance', label: 'Distance (miles)', type: 'number', default: 300 },
      { id: 'mpg', label: 'Vehicle MPG', type: 'number', default: 28 },
      { id: 'price', label: 'Fuel price ($/gal)', type: 'number', default: 3.5, step: 0.01 },
    ],
    compute: ({ distance, mpg, price }) => {
      const gal = distance / mpg;
      const cost = gal * price;
      return `Fuel needed: ${fmt(gal, 2)} gal\nTotal cost: ${money(cost)}\nCost per mile: ${money(cost / distance)}`;
    },
  },
];

// ============================================================
// Additional 50 calculators (from additional_50_calculators.md)
// ============================================================
CALCULATORS.push(
  // --- Finance & Economics ---
  {
    id: 'monthly-interest-rate',
    name: 'Monthly Interest Rate',
    category: 'Finance',
    keywords: ['monthly rate', 'periodic rate'],
    description: 'Convert an annual interest rate to a monthly rate (r = annual / 12).',
    inputs: [{ id: 'annual', label: 'Annual Rate (%)', type: 'number', default: 6, step: 0.01 }],
    compute: ({ annual }) => `Monthly rate: ${fmt(annual / 12, 4)}%\nDecimal: ${fmt(annual / 1200, 6)}`,
  },
  {
    id: 'loan-balance-remaining',
    name: 'Loan Balance Remaining',
    category: 'Finance',
    keywords: ['loan balance', 'remaining', 'principal'],
    description: 'Remaining principal after n payments. B = P(1+r)^n − M((1+r)^n − 1)/r',
    inputs: [
      { id: 'P', label: 'Original Principal ($)', type: 'number', default: 20000 },
      { id: 'annual', label: 'Annual Rate (%)', type: 'number', default: 6, step: 0.01 },
      { id: 'M', label: 'Monthly Payment ($)', type: 'number', default: 386.66 },
      { id: 'n', label: 'Payments Made', type: 'number', default: 12 },
    ],
    compute: ({ P, annual, M, n }) => {
      const r = annual / 100 / 12;
      const growth = Math.pow(1 + r, n);
      const B = r === 0 ? P - M * n : P * growth - M * (growth - 1) / r;
      return `Balance remaining: ${money(Math.max(0, B))}`;
    },
  },
  {
    id: 'roi-basic',
    name: 'ROI (Gain/Cost)',
    category: 'Finance',
    keywords: ['roi', 'return', 'simple'],
    description: 'Simple return on investment. ROI = (Gain − Cost) / Cost.',
    inputs: [
      { id: 'gain', label: 'Gain ($)', type: 'number', default: 1500 },
      { id: 'cost', label: 'Cost ($)', type: 'number', default: 1000 },
    ],
    compute: ({ gain, cost }) => {
      if (cost === 0) return { error: 'Cost cannot be zero.' };
      return `ROI: ${fmt(((gain - cost) / cost) * 100, 2)}%`;
    },
  },
  {
    id: 'dti',
    name: 'Debt-to-Income Ratio',
    category: 'Finance',
    keywords: ['dti', 'debt to income'],
    description: 'DTI = total monthly debt / gross monthly income.',
    inputs: [
      { id: 'debt', label: 'Total Monthly Debt ($)', type: 'number', default: 1500 },
      { id: 'income', label: 'Gross Monthly Income ($)', type: 'number', default: 5000 },
    ],
    compute: ({ debt, income }) => {
      if (income === 0) return { error: 'Income cannot be zero.' };
      const dti = (debt / income) * 100;
      let note = 'Excellent';
      if (dti > 43) note = 'High — lenders usually decline';
      else if (dti > 36) note = 'Moderate';
      else if (dti > 20) note = 'Manageable';
      return `DTI: ${fmt(dti, 2)}%\n${note}`;
    },
  },
  {
    id: 'inflation-adjustment',
    name: 'Inflation Adjustment',
    category: 'Finance',
    keywords: ['inflation', 'purchasing power', 'future value'],
    description: 'Future value of money with inflation. FV = PV × (1 + i)^t.',
    inputs: [
      { id: 'pv', label: 'Present Value ($)', type: 'number', default: 1000 },
      { id: 'rate', label: 'Inflation Rate (%)', type: 'number', default: 3, step: 0.01 },
      { id: 'years', label: 'Years', type: 'number', default: 10 },
    ],
    compute: ({ pv, rate, years }) => {
      const fv = pv * Math.pow(1 + rate / 100, years);
      const pvEquiv = pv / Math.pow(1 + rate / 100, years);
      return `Needed in ${years}y to match: ${money(fv)}\n${money(pv)} today = ${money(pvEquiv)} in ${years}y buying power`;
    },
  },
  {
    id: 'rule-of-72',
    name: 'Rule of 72',
    category: 'Finance',
    keywords: ['rule of 72', 'doubling time'],
    description: 'Years for money to double. Years ≈ 72 / rate.',
    inputs: [{ id: 'rate', label: 'Annual Rate (%)', type: 'number', default: 7, step: 0.01 }],
    compute: ({ rate }) => {
      if (rate === 0) return { error: 'Rate must be non-zero.' };
      return `Doubles in: ${fmt(72 / rate, 2)} years`;
    },
  },
  {
    id: 'net-worth',
    name: 'Net Worth',
    category: 'Finance',
    keywords: ['net worth', 'assets', 'liabilities'],
    description: 'Net Worth = Assets − Liabilities.',
    inputs: [
      { id: 'assets', label: 'Total Assets ($)', type: 'number', default: 250000 },
      { id: 'liab', label: 'Total Liabilities ($)', type: 'number', default: 100000 },
    ],
    compute: ({ assets, liab }) => `Net Worth: ${money(assets - liab)}`,
  },
  {
    id: 'profit-margin',
    name: 'Profit Margin',
    category: 'Finance',
    keywords: ['profit margin', 'margin'],
    description: 'Margin = Profit / Revenue.',
    inputs: [
      { id: 'revenue', label: 'Revenue ($)', type: 'number', default: 10000 },
      { id: 'cost', label: 'Cost ($)', type: 'number', default: 6000 },
    ],
    compute: ({ revenue, cost }) => {
      if (revenue === 0) return { error: 'Revenue cannot be zero.' };
      const profit = revenue - cost;
      return `Profit: ${money(profit)}\nMargin: ${fmt((profit / revenue) * 100, 2)}%`;
    },
  },
  {
    id: 'revenue-growth',
    name: 'Revenue Growth Rate',
    category: 'Finance',
    keywords: ['growth', 'revenue growth'],
    description: 'Growth = (New − Old) / Old.',
    inputs: [
      { id: 'oldRev', label: 'Previous Period ($)', type: 'number', default: 50000 },
      { id: 'newRev', label: 'Current Period ($)', type: 'number', default: 65000 },
    ],
    compute: ({ oldRev, newRev }) => {
      if (oldRev === 0) return { error: 'Previous period cannot be zero.' };
      return `Growth: ${fmt(((newRev - oldRev) / oldRev) * 100, 2)}%`;
    },
  },
  {
    id: 'cost-per-unit',
    name: 'Cost per Unit',
    category: 'Finance',
    keywords: ['cost per unit', 'unit cost'],
    description: 'Total Cost / Units.',
    inputs: [
      { id: 'total', label: 'Total Cost ($)', type: 'number', default: 500 },
      { id: 'units', label: 'Units', type: 'number', default: 25 },
    ],
    compute: ({ total, units }) => {
      if (units === 0) return { error: 'Units cannot be zero.' };
      return `Cost per unit: ${money(total / units)}`;
    },
  },

  // --- Time & Productivity ---
  {
    id: 'hours-to-minutes',
    name: 'Hours → Minutes',
    category: 'Time',
    keywords: ['hours to minutes'],
    description: 'Minutes = Hours × 60.',
    inputs: [{ id: 'hours', label: 'Hours', type: 'number', default: 1.5 }],
    compute: ({ hours }) => `${fmt(hours * 60, 4)} minutes`,
  },
  {
    id: 'minutes-to-seconds',
    name: 'Minutes → Seconds',
    category: 'Time',
    keywords: ['minutes to seconds'],
    description: 'Seconds = Minutes × 60.',
    inputs: [{ id: 'minutes', label: 'Minutes', type: 'number', default: 5 }],
    compute: ({ minutes }) => `${fmt(minutes * 60, 4)} seconds`,
  },
  {
    id: 'work-completion',
    name: 'Work Completion Time',
    category: 'Time',
    keywords: ['work', 'completion', 'time'],
    description: 'Total Time = Work / Rate.',
    inputs: [
      { id: 'work', label: 'Work (units)', type: 'number', default: 100 },
      { id: 'rate', label: 'Rate (units/hour)', type: 'number', default: 12 },
    ],
    compute: ({ work, rate }) => {
      if (rate === 0) return { error: 'Rate cannot be zero.' };
      const hrs = work / rate;
      return `Time to complete: ${fmt(hrs, 2)} hours (${fmt(hrs * 60, 0)} min)`;
    },
  },
  {
    id: 'time-saved-percent',
    name: 'Time Saved %',
    category: 'Time',
    keywords: ['time saved', 'efficiency'],
    description: 'Time Saved = Saved / Original.',
    inputs: [
      { id: 'original', label: 'Original Time', type: 'number', default: 60 },
      { id: 'saved', label: 'Time Saved', type: 'number', default: 15 },
    ],
    compute: ({ original, saved }) => {
      if (original === 0) return { error: 'Original cannot be zero.' };
      return `Time saved: ${fmt((saved / original) * 100, 2)}%`;
    },
  },
  {
    id: 'average-speed',
    name: 'Average Speed',
    category: 'Time',
    keywords: ['average speed', 'velocity'],
    description: 'Total Distance / Total Time.',
    inputs: [
      { id: 'distance', label: 'Distance', type: 'number', default: 150 },
      { id: 'time', label: 'Time (hours)', type: 'number', default: 2.5 },
    ],
    compute: ({ distance, time }) => {
      if (time === 0) return { error: 'Time cannot be zero.' };
      return `Average speed: ${fmt(distance / time, 3)} units/hour`;
    },
  },

  // --- Conversions ---
  {
    id: 'liters-to-gallons',
    name: 'Liters → Gallons',
    category: 'Conversions',
    keywords: ['liters', 'gallons'],
    description: 'gal = L × 0.264172 (US gallons).',
    inputs: [{ id: 'L', label: 'Liters', type: 'number', default: 1 }],
    compute: ({ L }) => `${fmt(L * 0.264172, 4)} US gallons`,
  },
  {
    id: 'gallons-to-liters',
    name: 'Gallons → Liters',
    category: 'Conversions',
    keywords: ['gallons', 'liters'],
    description: 'L = gal × 3.78541.',
    inputs: [{ id: 'gal', label: 'Gallons (US)', type: 'number', default: 1 }],
    compute: ({ gal }) => `${fmt(gal * 3.78541, 4)} liters`,
  },
  {
    id: 'sqft-to-sqm',
    name: 'Square Feet → Square Meters',
    category: 'Conversions',
    keywords: ['square feet', 'square meters'],
    description: 'm² = ft² × 0.092903.',
    inputs: [{ id: 'ft2', label: 'Square Feet', type: 'number', default: 100 }],
    compute: ({ ft2 }) => `${fmt(ft2 * 0.092903, 4)} m²`,
  },
  {
    id: 'acres-to-sqft',
    name: 'Acres → Square Feet',
    category: 'Conversions',
    keywords: ['acres', 'square feet'],
    description: 'ft² = acres × 43,560.',
    inputs: [{ id: 'acres', label: 'Acres', type: 'number', default: 1 }],
    compute: ({ acres }) => `${fmt(acres * 43560, 2)} ft²`,
  },
  {
    id: 'oz-to-grams',
    name: 'Ounces → Grams',
    category: 'Conversions',
    keywords: ['ounces', 'grams'],
    description: 'g = oz × 28.3495.',
    inputs: [{ id: 'oz', label: 'Ounces', type: 'number', default: 1 }],
    compute: ({ oz }) => `${fmt(oz * 28.3495, 4)} grams`,
  },

  // --- Health & Fitness ---
  {
    id: 'lean-body-mass',
    name: 'Lean Body Mass',
    category: 'Health',
    keywords: ['lean body mass', 'lbm'],
    description: 'LBM = weight × (1 − body fat %).',
    inputs: [
      { id: 'weight', label: 'Weight (kg)', type: 'number', default: 70 },
      { id: 'bf', label: 'Body Fat %', type: 'number', default: 20 },
    ],
    compute: ({ weight, bf }) => {
      const lbm = weight * (1 - bf / 100);
      return `Lean Body Mass: ${fmt(lbm, 2)} kg (${fmt(lbm * 2.20462, 2)} lb)`;
    },
  },
  {
    id: 'calorie-maintenance',
    name: 'Calorie Maintenance',
    category: 'Health',
    keywords: ['maintenance', 'calories'],
    description: 'Maintenance = BMR × activity factor.',
    inputs: [
      { id: 'bmr', label: 'BMR (cal/day)', type: 'number', default: 1600 },
      { id: 'factor', label: 'Activity Factor', type: 'select', default: '1.55', options: [
        { value: '1.2', label: 'Sedentary (1.2)' },
        { value: '1.375', label: 'Light (1.375)' },
        { value: '1.55', label: 'Moderate (1.55)' },
        { value: '1.725', label: 'Very Active (1.725)' },
        { value: '1.9', label: 'Athlete (1.9)' },
      ] },
    ],
    compute: ({ bmr, factor }) => `Maintenance: ${fmt(bmr * parseFloat(factor), 0)} calories/day`,
  },
  {
    id: 'protein-intake',
    name: 'Protein Intake',
    category: 'Health',
    keywords: ['protein', 'intake'],
    description: 'Protein (g) = bodyweight × factor.',
    inputs: [
      { id: 'weight', label: 'Weight (kg)', type: 'number', default: 70 },
      { id: 'factor', label: 'Factor (g/kg)', type: 'select', default: '1.6', options: [
        { value: '0.8', label: 'Sedentary (0.8)' },
        { value: '1.2', label: 'Active (1.2)' },
        { value: '1.6', label: 'Strength training (1.6)' },
        { value: '2.0', label: 'Hard training / cutting (2.0)' },
        { value: '2.4', label: 'Elite / bulking (2.4)' },
      ] },
    ],
    compute: ({ weight, factor }) => `Daily protein: ${fmt(weight * parseFloat(factor), 0)} g`,
  },
  {
    id: 'water-intake-simple',
    name: 'Water Intake (Simple)',
    category: 'Health',
    keywords: ['water', 'hydration', 'oz'],
    description: 'Water (oz) ≈ bodyweight × 0.5.',
    inputs: [{ id: 'lbs', label: 'Weight (lbs)', type: 'number', default: 160 }],
    compute: ({ lbs }) => {
      const oz = lbs * 0.5;
      return `Water: ${fmt(oz, 1)} oz (${fmt(oz * 0.0295735, 2)} L)`;
    },
  },
  {
    id: 'vo2-max',
    name: 'VO₂ Max Estimate',
    category: 'Health',
    keywords: ['vo2 max', 'cardio fitness'],
    description: 'VO₂max ≈ 15 × (HRmax / HRrest).',
    inputs: [
      { id: 'hrmax', label: 'Max Heart Rate (bpm)', type: 'number', default: 190 },
      { id: 'hrrest', label: 'Resting Heart Rate (bpm)', type: 'number', default: 60 },
    ],
    compute: ({ hrmax, hrrest }) => {
      if (hrrest === 0) return { error: 'Resting HR cannot be zero.' };
      return `VO₂max: ${fmt(15 * (hrmax / hrrest), 2)} ml/kg/min`;
    },
  },

  // --- Geometry & Space ---
  {
    id: 'triangle-area-simple',
    name: 'Triangle Area (base × height)',
    category: 'Geometry',
    keywords: ['triangle', 'area'],
    description: 'A = (base × height) / 2.',
    inputs: [
      { id: 'base', label: 'Base', type: 'number', default: 10 },
      { id: 'height', label: 'Height', type: 'number', default: 5 },
    ],
    compute: ({ base, height }) => `Area: ${fmt((base * height) / 2, 4)}`,
  },
  {
    id: 'cylinder-volume',
    name: 'Cylinder Volume',
    category: 'Geometry',
    keywords: ['cylinder', 'volume'],
    description: 'V = πr²h.',
    inputs: [
      { id: 'r', label: 'Radius', type: 'number', default: 3 },
      { id: 'h', label: 'Height', type: 'number', default: 10 },
    ],
    compute: ({ r, h }) => {
      const v = Math.PI * r * r * h;
      const sa = 2 * Math.PI * r * (r + h);
      return `Volume: ${fmt(v, 4)}\nSurface area: ${fmt(sa, 4)}`;
    },
  },
  {
    id: 'sphere-volume',
    name: 'Sphere Volume',
    category: 'Geometry',
    keywords: ['sphere', 'volume', 'ball'],
    description: 'V = (4/3)πr³.',
    inputs: [{ id: 'r', label: 'Radius', type: 'number', default: 5 }],
    compute: ({ r }) => {
      const v = (4 / 3) * Math.PI * r ** 3;
      const sa = 4 * Math.PI * r * r;
      return `Volume: ${fmt(v, 4)}\nSurface area: ${fmt(sa, 4)}`;
    },
  },
  {
    id: 'cube-surface',
    name: 'Cube Surface Area',
    category: 'Geometry',
    keywords: ['cube', 'surface area'],
    description: 'SA = 6a².',
    inputs: [{ id: 'a', label: 'Edge length', type: 'number', default: 4 }],
    compute: ({ a }) => `Surface area: ${fmt(6 * a * a, 4)}\nVolume: ${fmt(a ** 3, 4)}`,
  },
  {
    id: 'rectangle-diagonal',
    name: 'Rectangle Diagonal',
    category: 'Geometry',
    keywords: ['rectangle', 'diagonal'],
    description: 'd = √(l² + w²).',
    inputs: [
      { id: 'l', label: 'Length', type: 'number', default: 6 },
      { id: 'w', label: 'Width', type: 'number', default: 8 },
    ],
    compute: ({ l, w }) => `Diagonal: ${fmt(Math.sqrt(l * l + w * w), 4)}`,
  },

  // --- Statistics ---
  {
    id: 'median-stat',
    name: 'Median',
    category: 'Statistics',
    keywords: ['median', 'middle'],
    description: 'Middle value of a sorted dataset.',
    inputs: [{ id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '4, 7, 2, 9, 5' }],
    compute: ({ nums }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
      if (!arr.length) return { error: 'Enter numbers.' };
      const m = Math.floor(arr.length / 2);
      const med = arr.length % 2 ? arr[m] : (arr[m - 1] + arr[m]) / 2;
      return `Median: ${fmt(med, 4)}`;
    },
  },
  {
    id: 'mode-stat',
    name: 'Mode',
    category: 'Statistics',
    keywords: ['mode', 'most frequent'],
    description: 'Most frequent value(s) in a dataset.',
    inputs: [{ id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '1, 2, 2, 3, 4, 4, 4' }],
    compute: ({ nums }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (!arr.length) return { error: 'Enter numbers.' };
      const count = {};
      arr.forEach(n => count[n] = (count[n] || 0) + 1);
      const max = Math.max(...Object.values(count));
      const modes = Object.keys(count).filter(k => count[k] === max);
      return `Mode: ${modes.join(', ')} (freq ${max})`;
    },
  },
  {
    id: 'range-stat',
    name: 'Range',
    category: 'Statistics',
    keywords: ['range', 'max minus min'],
    description: 'Range = Max − Min.',
    inputs: [{ id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '5, 12, 3, 19, 8' }],
    compute: ({ nums }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (!arr.length) return { error: 'Enter numbers.' };
      const min = Math.min(...arr), max = Math.max(...arr);
      return `Min: ${min}\nMax: ${max}\nRange: ${fmt(max - min, 4)}`;
    },
  },
  {
    id: 'variance-stat',
    name: 'Variance',
    category: 'Statistics',
    keywords: ['variance'],
    description: 'σ² = Σ(x − mean)² / n.',
    inputs: [
      { id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '2, 4, 4, 4, 5, 5, 7, 9' },
      { id: 'type', label: 'Type', type: 'select', default: 'pop', options: [{ value: 'pop', label: 'Population (÷ n)' }, { value: 'samp', label: 'Sample (÷ n-1)' }] },
    ],
    compute: ({ nums, type }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (arr.length < 2) return { error: 'Need at least 2 numbers.' };
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const sq = arr.reduce((a, x) => a + (x - mean) ** 2, 0);
      const v = sq / (type === 'samp' ? arr.length - 1 : arr.length);
      return `Mean: ${fmt(mean, 4)}\nVariance: ${fmt(v, 4)}`;
    },
  },
  {
    id: 'std-deviation',
    name: 'Standard Deviation',
    category: 'Statistics',
    keywords: ['std dev', 'standard deviation', 'sigma'],
    description: 'σ = √variance.',
    inputs: [
      { id: 'nums', label: 'Numbers (comma-separated)', type: 'text', default: '2, 4, 4, 4, 5, 5, 7, 9' },
      { id: 'type', label: 'Type', type: 'select', default: 'pop', options: [{ value: 'pop', label: 'Population' }, { value: 'samp', label: 'Sample' }] },
    ],
    compute: ({ nums, type }) => {
      const arr = nums.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (arr.length < 2) return { error: 'Need at least 2 numbers.' };
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const sq = arr.reduce((a, x) => a + (x - mean) ** 2, 0);
      const v = sq / (type === 'samp' ? arr.length - 1 : arr.length);
      return `Mean: ${fmt(mean, 4)}\nStd Dev: ${fmt(Math.sqrt(v), 4)}`;
    },
  },

  // --- Driving & Travel ---
  {
    id: 'cost-per-mile',
    name: 'Cost per Mile',
    category: 'Travel',
    keywords: ['cost per mile', 'mpg'],
    description: 'Cost per mile = fuel price / MPG.',
    inputs: [
      { id: 'price', label: 'Fuel price ($/gal)', type: 'number', default: 3.5, step: 0.01 },
      { id: 'mpg', label: 'MPG', type: 'number', default: 28 },
    ],
    compute: ({ price, mpg }) => {
      if (mpg === 0) return { error: 'MPG cannot be zero.' };
      return `Cost per mile: ${money(price / mpg)}`;
    },
  },
  {
    id: 'trip-cost-simple',
    name: 'Trip Cost (Simple)',
    category: 'Travel',
    keywords: ['trip cost'],
    description: 'Trip cost = Distance / MPG × price.',
    inputs: [
      { id: 'distance', label: 'Distance (miles)', type: 'number', default: 300 },
      { id: 'mpg', label: 'MPG', type: 'number', default: 28 },
      { id: 'price', label: 'Fuel price ($/gal)', type: 'number', default: 3.5, step: 0.01 },
    ],
    compute: ({ distance, mpg, price }) => {
      if (mpg === 0) return { error: 'MPG cannot be zero.' };
      return `Total trip cost: ${money((distance / mpg) * price)}`;
    },
  },
  {
    id: 'acceleration',
    name: 'Acceleration',
    category: 'Travel',
    keywords: ['acceleration', 'physics'],
    description: 'a = Δv / t.',
    inputs: [
      { id: 'dv', label: 'Change in velocity', type: 'number', default: 60 },
      { id: 't', label: 'Time (seconds)', type: 'number', default: 8 },
    ],
    compute: ({ dv, t }) => {
      if (t === 0) return { error: 'Time cannot be zero.' };
      return `Acceleration: ${fmt(dv / t, 4)} units/s²`;
    },
  },
  {
    id: 'travel-distance',
    name: 'Travel Distance',
    category: 'Travel',
    keywords: ['distance', 'd=vt'],
    description: 'd = v × t.',
    inputs: [
      { id: 'v', label: 'Velocity', type: 'number', default: 60 },
      { id: 't', label: 'Time (hours)', type: 'number', default: 2.5 },
    ],
    compute: ({ v, t }) => `Distance: ${fmt(v * t, 4)}`,
  },

  // --- Tech & Digital ---
  {
    id: 'download-efficiency',
    name: 'Download Speed Efficiency',
    category: 'Tech',
    keywords: ['download', 'efficiency', 'speed'],
    description: 'Efficiency = actual / advertised.',
    inputs: [
      { id: 'actual', label: 'Actual (Mbps)', type: 'number', default: 85 },
      { id: 'advertised', label: 'Advertised (Mbps)', type: 'number', default: 100 },
    ],
    compute: ({ actual, advertised }) => {
      if (advertised === 0) return { error: 'Advertised cannot be zero.' };
      return `Efficiency: ${fmt((actual / advertised) * 100, 2)}%`;
    },
  },
  {
    id: 'compression-ratio',
    name: 'File Compression Ratio',
    category: 'Tech',
    keywords: ['compression', 'ratio', 'zip'],
    description: 'Ratio = Original / Compressed.',
    inputs: [
      { id: 'original', label: 'Original size', type: 'number', default: 500 },
      { id: 'compressed', label: 'Compressed size', type: 'number', default: 120 },
    ],
    compute: ({ original, compressed }) => {
      if (compressed === 0) return { error: 'Compressed size cannot be zero.' };
      const ratio = original / compressed;
      const saved = ((original - compressed) / original) * 100;
      return `Ratio: ${fmt(ratio, 2)}:1\nSpace saved: ${fmt(saved, 2)}%`;
    },
  },
  {
    id: 'bitrate',
    name: 'Bitrate',
    category: 'Tech',
    keywords: ['bitrate', 'bits per second'],
    description: 'Bitrate = bits / seconds. Enter file size and duration.',
    inputs: [
      { id: 'sizeMB', label: 'File size (MB)', type: 'number', default: 50 },
      { id: 'seconds', label: 'Duration (seconds)', type: 'number', default: 180 },
    ],
    compute: ({ sizeMB, seconds }) => {
      if (seconds === 0) return { error: 'Duration cannot be zero.' };
      const bits = sizeMB * 8 * 1024 * 1024;
      const bps = bits / seconds;
      return `Bitrate: ${fmt(bps, 0)} bps\n${fmt(bps / 1000, 2)} kbps\n${fmt(bps / 1e6, 3)} Mbps`;
    },
  },

  // --- Shopping & Everyday ---
  {
    id: 'bogo',
    name: 'Buy One Get One Value',
    category: 'Shopping',
    keywords: ['bogo', 'buy one get one'],
    description: 'Effective price = total / items.',
    inputs: [
      { id: 'total', label: 'Total Price ($)', type: 'number', default: 20 },
      { id: 'items', label: 'Items Received', type: 'number', default: 2 },
    ],
    compute: ({ total, items }) => {
      if (items === 0) return { error: 'Items cannot be zero.' };
      return `Effective price per item: ${money(total / items)}`;
    },
  },
  {
    id: 'price-per-use',
    name: 'Price per Use',
    category: 'Shopping',
    keywords: ['cost per use', 'price per use'],
    description: 'Cost / uses = price per use.',
    inputs: [
      { id: 'cost', label: 'Cost ($)', type: 'number', default: 120 },
      { id: 'uses', label: 'Expected Uses', type: 'number', default: 60 },
    ],
    compute: ({ cost, uses }) => {
      if (uses === 0) return { error: 'Uses cannot be zero.' };
      return `Price per use: ${money(cost / uses)}`;
    },
  },
  {
    id: 'bulk-savings',
    name: 'Bulk Savings %',
    category: 'Shopping',
    keywords: ['bulk', 'savings'],
    description: '(Single-unit price − Bulk unit price) / Single-unit price.',
    inputs: [
      { id: 'single', label: 'Single-unit price ($)', type: 'number', default: 2.5, step: 0.01 },
      { id: 'bulk', label: 'Bulk unit price ($)', type: 'number', default: 1.8, step: 0.01 },
    ],
    compute: ({ single, bulk }) => {
      if (single === 0) return { error: 'Single-unit price cannot be zero.' };
      return `Savings: ${fmt(((single - bulk) / single) * 100, 2)}%`;
    },
  },

  // --- General Math ---
  {
    id: 'logarithm',
    name: 'Logarithm',
    category: 'Math',
    keywords: ['log', 'logarithm', 'ln'],
    description: 'log_b(x) — logarithm of x in any base.',
    inputs: [
      { id: 'x', label: 'x', type: 'number', default: 1000 },
      { id: 'base', label: 'Base', type: 'number', default: 10 },
    ],
    compute: ({ x, base }) => {
      if (x <= 0 || base <= 0 || base === 1) return { error: 'Need x>0 and base>0, base≠1.' };
      return `log_${base}(${x}) = ${fmt(Math.log(x) / Math.log(base), 6)}\nln(${x}) = ${fmt(Math.log(x), 6)}\nlog₁₀(${x}) = ${fmt(Math.log10(x), 6)}`;
    },
  },
  {
    id: 'exponent-rule',
    name: 'Exponent Rule',
    category: 'Math',
    keywords: ['exponent', 'power'],
    description: 'a^m × a^n = a^(m+n).',
    inputs: [
      { id: 'a', label: 'Base a', type: 'number', default: 2 },
      { id: 'm', label: 'Exponent m', type: 'number', default: 3 },
      { id: 'n', label: 'Exponent n', type: 'number', default: 4 },
    ],
    compute: ({ a, m, n }) => `${a}^${m} × ${a}^${n} = ${a}^${m + n} = ${fmt(Math.pow(a, m + n), 6)}`,
  },
  {
    id: 'square-root',
    name: 'Square Root',
    category: 'Math',
    keywords: ['square root', 'sqrt'],
    description: '√x — the principal square root.',
    inputs: [{ id: 'x', label: 'x', type: 'number', default: 144 }],
    compute: ({ x }) => {
      if (x < 0) return `√${x} = ${fmt(Math.sqrt(-x), 6)}i (imaginary)`;
      return `√${x} = ${fmt(Math.sqrt(x), 6)}\n∛${x} = ${fmt(Math.cbrt(x), 6)}`;
    },
  },
  {
    id: 'absolute-value',
    name: 'Absolute Value',
    category: 'Math',
    keywords: ['absolute value', 'abs'],
    description: '|x| — distance from zero.',
    inputs: [{ id: 'x', label: 'x', type: 'number', default: -42 }],
    compute: ({ x }) => `|${x}| = ${Math.abs(x)}`,
  },
  {
    id: 'linear-equation',
    name: 'Linear Equation (y = mx + b)',
    category: 'Math',
    keywords: ['linear', 'line', 'slope intercept'],
    description: 'Evaluate y = mx + b for a given x.',
    inputs: [
      { id: 'm', label: 'Slope m', type: 'number', default: 2 },
      { id: 'b', label: 'Intercept b', type: 'number', default: 3 },
      { id: 'x', label: 'x', type: 'number', default: 5 },
    ],
    compute: ({ m, b, x }) => {
      const xInt = m === 0 ? (b === 0 ? 'any x' : 'none') : fmt(-b / m, 4);
      return `y = ${m}x + ${b}\ny(${x}) = ${fmt(m * x + b, 4)}\nx-intercept: ${xInt}\ny-intercept: ${b}`;
    },
  },
  {
    id: 'pythagorean',
    name: 'Pythagorean Theorem',
    category: 'Math',
    keywords: ['pythagorean', 'right triangle', 'hypotenuse', 'a2 b2 c2', 'distance'],
    description: 'Solve a² + b² = c² for the missing side of a right triangle. Leave one field at 0 to solve for it.',
    inputs: [
      { id: 'a', label: 'Leg a', type: 'number', default: 3 },
      { id: 'b', label: 'Leg b', type: 'number', default: 4 },
      { id: 'c', label: 'Hypotenuse c (0 to solve for c)', type: 'number', default: 0 },
    ],
    compute: ({ a, b, c }) => {
      const has = (v) => isFinite(v) && v > 0;
      if (has(a) && has(b) && !has(c)) {
        const cc = Math.sqrt(a * a + b * b);
        return `c = √(${a}² + ${b}²)\nc = ${fmt(cc, 4)}`;
      }
      if (has(a) && has(c) && !has(b)) {
        if (c <= a) return { error: 'Hypotenuse c must be greater than leg a.' };
        const bb = Math.sqrt(c * c - a * a);
        return `b = √(${c}² − ${a}²)\nb = ${fmt(bb, 4)}`;
      }
      if (has(b) && has(c) && !has(a)) {
        if (c <= b) return { error: 'Hypotenuse c must be greater than leg b.' };
        const aa = Math.sqrt(c * c - b * b);
        return `a = √(${c}² − ${b}²)\na = ${fmt(aa, 4)}`;
      }
      if (has(a) && has(b) && has(c)) {
        const lhs = a * a + b * b;
        const rhs = c * c;
        const ok = Math.abs(lhs - rhs) < 1e-6;
        return `${a}² + ${b}² = ${fmt(lhs, 4)}\nc² = ${fmt(rhs, 4)}\n${ok ? '✓ Valid right triangle' : '✗ Not a right triangle'}`;
      }
      return { error: 'Enter any two sides; leave the unknown at 0.' };
    },
  },

  // ============ FINANCE EXPANSION (18) ============
  {
    id: 'hourly-to-annual', name: 'Hourly → Annual Salary', category: 'Finance',
    keywords: ['hourly', 'annual', 'salary', 'wage'],
    description: 'Convert an hourly wage to yearly gross pay.',
    inputs: [
      { id: 'rate', label: 'Hourly Rate ($)', type: 'number', default: 25, step: 0.25 },
      { id: 'hours', label: 'Hours per Week', type: 'number', default: 40 },
      { id: 'weeks', label: 'Weeks per Year', type: 'number', default: 52 },
    ],
    compute: ({ rate, hours, weeks }) => `Annual: ${money(rate * hours * weeks)}\nMonthly: ${money(rate * hours * weeks / 12)}\nWeekly: ${money(rate * hours)}`,
  },
  {
    id: 'annual-to-hourly', name: 'Annual → Hourly Rate', category: 'Finance',
    keywords: ['salary', 'hourly', 'wage'],
    description: 'Convert an annual salary to an equivalent hourly rate.',
    inputs: [
      { id: 'salary', label: 'Annual Salary ($)', type: 'number', default: 60000 },
      { id: 'hours', label: 'Hours per Week', type: 'number', default: 40 },
      { id: 'weeks', label: 'Weeks Worked', type: 'number', default: 52 },
    ],
    compute: ({ salary, hours, weeks }) => `Hourly: ${money(salary / (hours * weeks))}\nDaily (8h): ${money((salary / (hours * weeks)) * 8)}`,
  },
  {
    id: 'take-home-pay', name: 'Take-Home Pay (Estimate)', category: 'Finance',
    keywords: ['take home', 'net pay', 'after tax', 'paycheck'],
    description: 'Rough estimate of net pay after a blended tax rate.',
    inputs: [
      { id: 'gross', label: 'Gross Pay ($)', type: 'number', default: 5000 },
      { id: 'taxrate', label: 'Effective Tax Rate (%)', type: 'number', default: 22, step: 0.1 },
    ],
    compute: ({ gross, taxrate }) => `Tax withheld: ${money(gross * taxrate / 100)}\nTake-home: ${money(gross * (1 - taxrate / 100))}`,
  },
  {
    id: 'overtime-pay', name: 'Overtime Pay', category: 'Finance',
    keywords: ['overtime', '1.5x', 'wage'],
    description: 'Gross pay when weekly hours exceed the overtime threshold.',
    inputs: [
      { id: 'rate', label: 'Base Hourly Rate ($)', type: 'number', default: 20, step: 0.25 },
      { id: 'hours', label: 'Hours Worked', type: 'number', default: 46 },
      { id: 'threshold', label: 'OT Threshold (hrs)', type: 'number', default: 40 },
      { id: 'mult', label: 'OT Multiplier', type: 'number', default: 1.5, step: 0.1 },
    ],
    compute: ({ rate, hours, threshold, mult }) => {
      const reg = Math.min(hours, threshold) * rate;
      const ot = Math.max(0, hours - threshold) * rate * mult;
      return `Regular: ${money(reg)}\nOvertime: ${money(ot)}\nTotal: ${money(reg + ot)}`;
    },
  },
  {
    id: 'tip-split', name: 'Tip & Bill Split', category: 'Finance',
    keywords: ['tip', 'split', 'bill', 'restaurant'],
    description: 'Split a bill with tip across a group.',
    inputs: [
      { id: 'bill', label: 'Bill ($)', type: 'number', default: 84 },
      { id: 'tip', label: 'Tip (%)', type: 'number', default: 18 },
      { id: 'people', label: 'People', type: 'number', default: 4 },
    ],
    compute: ({ bill, tip, people }) => {
      const tipAmt = bill * tip / 100;
      const total = bill + tipAmt;
      return `Tip: ${money(tipAmt)}\nTotal: ${money(total)}\nPer person: ${money(total / Math.max(1, people))}`;
    },
  },
  {
    id: 'break-even-units', name: 'Break-Even Units', category: 'Finance',
    keywords: ['break even', 'business', 'units'],
    description: 'Units needed to cover fixed costs.',
    inputs: [
      { id: 'fixed', label: 'Fixed Costs ($)', type: 'number', default: 10000 },
      { id: 'price', label: 'Price per Unit ($)', type: 'number', default: 50 },
      { id: 'variable', label: 'Variable Cost per Unit ($)', type: 'number', default: 30, step: 0.5 },
    ],
    compute: ({ fixed, price, variable }) => {
      const margin = price - variable;
      if (margin <= 0) return { error: 'Price must exceed variable cost.' };
      const units = fixed / margin;
      return `Contribution margin: ${money(margin)}\nBreak-even units: ${fmt(Math.ceil(units), 0)}\nBreak-even revenue: ${money(Math.ceil(units) * price)}`;
    },
  },
  {
    id: 'markup', name: 'Markup %', category: 'Finance',
    keywords: ['markup', 'pricing'],
    description: 'Selling price from cost + markup percent.',
    inputs: [
      { id: 'cost', label: 'Cost ($)', type: 'number', default: 40 },
      { id: 'markup', label: 'Markup (%)', type: 'number', default: 50 },
    ],
    compute: ({ cost, markup }) => {
      const price = cost * (1 + markup / 100);
      return `Price: ${money(price)}\nProfit: ${money(price - cost)}\nMargin: ${fmt((price - cost) / price * 100, 2)}%`;
    },
  },
  {
    id: 'retirement-401k', name: '401(k) Growth', category: 'Finance',
    keywords: ['401k', 'retirement', 'match'],
    description: 'Project 401(k) balance with employer match.',
    inputs: [
      { id: 'salary', label: 'Annual Salary ($)', type: 'number', default: 70000 },
      { id: 'contrib', label: 'Your Contribution (%)', type: 'number', default: 6 },
      { id: 'match', label: 'Employer Match (%)', type: 'number', default: 3 },
      { id: 'rate', label: 'Annual Return (%)', type: 'number', default: 7, step: 0.1 },
      { id: 'years', label: 'Years', type: 'number', default: 30 },
    ],
    compute: ({ salary, contrib, match, rate, years }) => {
      const monthly = salary * (contrib + match) / 100 / 12;
      const r = rate / 100 / 12, n = years * 12;
      const fv = r === 0 ? monthly * n : monthly * ((Math.pow(1 + r, n) - 1) / r);
      return `Monthly contribution (incl. match): ${money(monthly)}\nProjected balance: ${money(fv)}\nTotal contributed: ${money(monthly * n)}`;
    },
  },
  {
    id: 'annuity-fv', name: 'Future Value of Annuity', category: 'Finance',
    keywords: ['annuity', 'future value'],
    description: 'FV of equal periodic deposits.',
    inputs: [
      { id: 'pmt', label: 'Payment per Period ($)', type: 'number', default: 200 },
      { id: 'rate', label: 'Rate per Period (%)', type: 'number', default: 0.5, step: 0.01 },
      { id: 'n', label: 'Number of Periods', type: 'number', default: 120 },
    ],
    compute: ({ pmt, rate, n }) => {
      const r = rate / 100;
      const fv = r === 0 ? pmt * n : pmt * ((Math.pow(1 + r, n) - 1) / r);
      return `FV: ${money(fv)}\nTotal paid in: ${money(pmt * n)}\nInterest earned: ${money(fv - pmt * n)}`;
    },
  },
  {
    id: 'present-value', name: 'Present Value', category: 'Finance',
    keywords: ['present value', 'discount'],
    description: 'Discount a future sum to today’s value.',
    inputs: [
      { id: 'fv', label: 'Future Value ($)', type: 'number', default: 10000 },
      { id: 'rate', label: 'Discount Rate (%)', type: 'number', default: 5, step: 0.1 },
      { id: 'years', label: 'Years', type: 'number', default: 10 },
    ],
    compute: ({ fv, rate, years }) => `PV: ${money(fv / Math.pow(1 + rate / 100, years))}`,
  },
  {
    id: 'cagr', name: 'CAGR', category: 'Finance',
    keywords: ['cagr', 'growth', 'compound annual growth rate'],
    description: 'Compound Annual Growth Rate between two values.',
    inputs: [
      { id: 'begin', label: 'Beginning Value ($)', type: 'number', default: 1000 },
      { id: 'end', label: 'Ending Value ($)', type: 'number', default: 2500 },
      { id: 'years', label: 'Years', type: 'number', default: 5 },
    ],
    compute: ({ begin, end, years }) => {
      if (begin <= 0 || years <= 0) return { error: 'Beginning value and years must be positive.' };
      const g = Math.pow(end / begin, 1 / years) - 1;
      return `CAGR: ${fmt(g * 100, 3)}%`;
    },
  },
  {
    id: 'apr-to-apy', name: 'APR → APY', category: 'Finance',
    keywords: ['apr', 'apy', 'compounding'],
    description: 'Convert nominal APR to effective APY.',
    inputs: [
      { id: 'apr', label: 'APR (%)', type: 'number', default: 6, step: 0.01 },
      { id: 'n', label: 'Compounding Periods / Year', type: 'number', default: 12 },
    ],
    compute: ({ apr, n }) => `APY: ${fmt((Math.pow(1 + apr / 100 / n, n) - 1) * 100, 4)}%`,
  },
  {
    id: 'cash-back', name: 'Cash Back Value', category: 'Finance',
    keywords: ['cash back', 'credit card', 'rewards'],
    description: 'Annual cash back from monthly spending.',
    inputs: [
      { id: 'spend', label: 'Monthly Spend ($)', type: 'number', default: 1500 },
      { id: 'rate', label: 'Cash Back (%)', type: 'number', default: 2, step: 0.1 },
    ],
    compute: ({ spend, rate }) => `Monthly: ${money(spend * rate / 100)}\nAnnual: ${money(spend * 12 * rate / 100)}`,
  },
  {
    id: 'monthly-gas-cost', name: 'Monthly Gas Cost', category: 'Finance',
    keywords: ['gas', 'commute', 'monthly fuel'],
    description: 'Monthly fuel cost from commute miles.',
    inputs: [
      { id: 'miles', label: 'Miles per Day', type: 'number', default: 30 },
      { id: 'days', label: 'Driving Days / Month', type: 'number', default: 20 },
      { id: 'mpg', label: 'MPG', type: 'number', default: 28 },
      { id: 'price', label: 'Gas Price ($/gal)', type: 'number', default: 3.5, step: 0.01 },
    ],
    compute: ({ miles, days, mpg, price }) => {
      const gal = (miles * days) / mpg;
      return `Gallons: ${fmt(gal, 2)}\nCost: ${money(gal * price)}`;
    },
  },
  {
    id: 'loan-affordability', name: 'Home Affordability (28% Rule)', category: 'Finance',
    keywords: ['affordability', 'house', 'can I afford'],
    description: 'Maximum monthly housing payment using the 28% gross-income rule.',
    inputs: [
      { id: 'income', label: 'Gross Annual Income ($)', type: 'number', default: 80000 },
      { id: 'pct', label: 'Housing Ratio (%)', type: 'number', default: 28 },
    ],
    compute: ({ income, pct }) => `Max monthly payment: ${money(income * pct / 100 / 12)}\nMax annual: ${money(income * pct / 100)}`,
  },
  {
    id: 'emergency-fund', name: 'Emergency Fund Target', category: 'Finance',
    keywords: ['emergency fund', 'savings'],
    description: 'Savings target to cover N months of expenses.',
    inputs: [
      { id: 'expenses', label: 'Monthly Expenses ($)', type: 'number', default: 3500 },
      { id: 'months', label: 'Months to Cover', type: 'number', default: 6 },
    ],
    compute: ({ expenses, months }) => `Target fund: ${money(expenses * months)}`,
  },
  {
    id: 'tax-estimate', name: 'Income Tax Estimate (Flat)', category: 'Finance',
    keywords: ['tax', 'income tax', 'flat tax'],
    description: 'Rough flat-rate tax estimate after a standard deduction.',
    inputs: [
      { id: 'income', label: 'Annual Income ($)', type: 'number', default: 75000 },
      { id: 'deduction', label: 'Standard Deduction ($)', type: 'number', default: 14600 },
      { id: 'rate', label: 'Effective Rate (%)', type: 'number', default: 22, step: 0.1 },
    ],
    compute: ({ income, deduction, rate }) => {
      const taxable = Math.max(0, income - deduction);
      const tax = taxable * rate / 100;
      return `Taxable: ${money(taxable)}\nTax owed: ${money(tax)}\nAfter tax: ${money(income - tax)}`;
    },
  },
  {
    id: 'four-percent-rule', name: '4% Retirement Rule', category: 'Finance',
    keywords: ['retirement', '4 percent', 'withdrawal', 'safe withdrawal'],
    description: 'Annual safe withdrawal from a retirement portfolio.',
    inputs: [
      { id: 'nest', label: 'Portfolio Balance ($)', type: 'number', default: 800000 },
      { id: 'rate', label: 'Withdrawal Rate (%)', type: 'number', default: 4, step: 0.1 },
    ],
    compute: ({ nest, rate }) => `Annual income: ${money(nest * rate / 100)}\nMonthly income: ${money(nest * rate / 100 / 12)}`,
  },

  // ============ HEALTH & FITNESS EXPANSION (12) ============
  {
    id: 'bsa', name: 'Body Surface Area (Mosteller)', category: 'Health',
    keywords: ['bsa', 'body surface'],
    description: 'Mosteller BSA formula: √(height × weight / 3600).',
    inputs: [
      { id: 'h', label: 'Height (cm)', type: 'number', default: 175 },
      { id: 'w', label: 'Weight (kg)', type: 'number', default: 70 },
    ],
    compute: ({ h, w }) => `BSA: ${fmt(Math.sqrt(h * w / 3600), 3)} m²`,
  },
  {
    id: 'waist-hip-ratio', name: 'Waist-to-Hip Ratio', category: 'Health',
    keywords: ['waist', 'hip', 'whr'],
    description: 'Waist circumference divided by hip circumference.',
    inputs: [
      { id: 'waist', label: 'Waist', type: 'number', default: 32 },
      { id: 'hip', label: 'Hip', type: 'number', default: 38 },
      { id: 'sex', label: 'Sex', type: 'select', default: 'm', options: [{ value: 'm', label: 'Male' }, { value: 'f', label: 'Female' }] },
    ],
    compute: ({ waist, hip, sex }) => {
      if (hip <= 0) return { error: 'Hip must be > 0.' };
      const r = waist / hip;
      const risk = sex === 'm'
        ? (r < 0.9 ? 'Low' : r < 1.0 ? 'Moderate' : 'High')
        : (r < 0.8 ? 'Low' : r < 0.85 ? 'Moderate' : 'High');
      return `Ratio: ${fmt(r, 3)}\nHealth risk: ${risk}`;
    },
  },
  {
    id: 'waist-height', name: 'Waist-to-Height Ratio', category: 'Health',
    keywords: ['waist', 'height', 'whtr'],
    description: 'Waist divided by height — a simple obesity indicator.',
    inputs: [
      { id: 'waist', label: 'Waist', type: 'number', default: 32 },
      { id: 'height', label: 'Height', type: 'number', default: 68 },
    ],
    compute: ({ waist, height }) => {
      const r = waist / height;
      const msg = r < 0.4 ? 'Underweight' : r < 0.5 ? 'Healthy' : r < 0.6 ? 'Overweight' : 'Obese';
      return `Ratio: ${fmt(r, 3)}\nCategory: ${msg}`;
    },
  },
  {
    id: 'one-rep-max', name: 'One-Rep Max (1RM)', category: 'Health',
    keywords: ['1rm', 'one rep max', 'strength', 'epley'],
    description: 'Estimate 1RM from a submaximal set (Epley).',
    inputs: [
      { id: 'weight', label: 'Weight Lifted', type: 'number', default: 185 },
      { id: 'reps', label: 'Reps Performed', type: 'number', default: 5 },
    ],
    compute: ({ weight, reps }) => {
      if (reps < 1) return { error: 'Reps must be ≥ 1.' };
      const oneRM = weight * (1 + reps / 30);
      return `Estimated 1RM: ${fmt(oneRM, 1)}\n80%: ${fmt(oneRM * 0.8, 1)}\n90%: ${fmt(oneRM * 0.9, 1)}`;
    },
  },
  {
    id: 'run-pace', name: 'Running Pace', category: 'Health',
    keywords: ['pace', 'running', 'mile', 'km'],
    description: 'Pace per mile/km given distance and time.',
    inputs: [
      { id: 'dist', label: 'Distance', type: 'number', default: 5, step: 0.01 },
      { id: 'unit', label: 'Unit', type: 'select', default: 'mi', options: [{ value: 'mi', label: 'miles' }, { value: 'km', label: 'km' }] },
      { id: 'minutes', label: 'Minutes', type: 'number', default: 30 },
      { id: 'seconds', label: 'Seconds', type: 'number', default: 0 },
    ],
    compute: ({ dist, unit, minutes, seconds }) => {
      if (dist <= 0) return { error: 'Distance must be > 0.' };
      const totalSec = minutes * 60 + seconds;
      const pace = totalSec / dist;
      const m = Math.floor(pace / 60), s = Math.round(pace % 60);
      return `Pace: ${m}:${String(s).padStart(2, '0')} per ${unit}\nSpeed: ${fmt(dist / (totalSec / 3600), 2)} ${unit}/h`;
    },
  },
  {
    id: 'steps-to-miles', name: 'Steps → Miles', category: 'Health',
    keywords: ['steps', 'miles', 'pedometer'],
    description: 'Convert step count to distance.',
    inputs: [
      { id: 'steps', label: 'Steps', type: 'number', default: 10000 },
      { id: 'stride', label: 'Stride (in)', type: 'number', default: 30 },
    ],
    compute: ({ steps, stride }) => {
      const miles = (steps * stride) / 63360;
      return `Miles: ${fmt(miles, 2)}\nKilometers: ${fmt(miles * 1.60934, 2)}`;
    },
  },
  {
    id: 'calories-burned-met', name: 'Calories Burned (MET)', category: 'Health',
    keywords: ['calories', 'met', 'exercise'],
    description: 'Calories burned using MET × weight × time.',
    inputs: [
      { id: 'met', label: 'MET Value', type: 'number', default: 7, step: 0.1 },
      { id: 'kg', label: 'Weight (kg)', type: 'number', default: 75 },
      { id: 'minutes', label: 'Minutes', type: 'number', default: 30 },
    ],
    compute: ({ met, kg, minutes }) => `Calories: ${fmt(met * kg * (minutes / 60), 1)} kcal`,
  },
  {
    id: 'sleep-cycle', name: 'Sleep Cycle Wake Time', category: 'Health',
    keywords: ['sleep', 'cycle', 'rem'],
    description: 'Suggested wake times based on 90-minute sleep cycles.',
    inputs: [
      { id: 'bedhh', label: 'Bed Hour (0-23)', type: 'number', default: 23 },
      { id: 'bedmm', label: 'Bed Minute', type: 'number', default: 0 },
    ],
    compute: ({ bedhh, bedmm }) => {
      const start = bedhh * 60 + bedmm + 14;
      const times = [3, 4, 5, 6].map(c => {
        const t = (start + c * 90) % 1440;
        return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')} (${c} cycles)`;
      });
      return `Wake at one of:\n${times.join('\n')}`;
    },
  },
  {
    id: 'pregnancy-due', name: 'Pregnancy Due Date', category: 'Health',
    keywords: ['pregnancy', 'due date', 'lmp'],
    description: 'Estimated due date (Naegele): LMP + 280 days.',
    inputs: [{ id: 'lmp', label: 'First Day of Last Period', type: 'date', default: '2026-01-01' }],
    compute: ({ lmp }) => {
      const d = new Date(lmp);
      if (isNaN(d)) return { error: 'Enter a valid date.' };
      const due = new Date(d.getTime() + 280 * 86400000);
      return `Due date: ${due.toDateString()}\nCurrent week: ${Math.floor((Date.now() - d.getTime()) / (7 * 86400000))}`;
    },
  },
  {
    id: 'target-heart-rate', name: 'Target Heart Rate Zones', category: 'Health',
    keywords: ['target heart rate', 'zones', 'training'],
    description: 'Karvonen zones from age and resting HR.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', default: 30 },
      { id: 'rest', label: 'Resting HR', type: 'number', default: 65 },
    ],
    compute: ({ age, rest }) => {
      const max = 220 - age;
      const hrr = max - rest;
      const zone = (lo, hi) => `${Math.round(rest + hrr * lo)}–${Math.round(rest + hrr * hi)} bpm`;
      return `Max HR: ${max}\nWarm-up (50-60%): ${zone(0.5, 0.6)}\nFat burn (60-70%): ${zone(0.6, 0.7)}\nAerobic (70-80%): ${zone(0.7, 0.8)}\nAnaerobic (80-90%): ${zone(0.8, 0.9)}`;
    },
  },
  {
    id: 'adjusted-body-weight', name: 'Adjusted Body Weight', category: 'Health',
    keywords: ['abw', 'adjusted body weight', 'dosing'],
    description: 'ABW = IBW + 0.4 × (actual − IBW).',
    inputs: [
      { id: 'ibw', label: 'Ideal Body Weight (kg)', type: 'number', default: 68 },
      { id: 'actual', label: 'Actual Weight (kg)', type: 'number', default: 95 },
    ],
    compute: ({ ibw, actual }) => `ABW: ${fmt(ibw + 0.4 * (actual - ibw), 1)} kg`,
  },
  {
    id: 'ffmi', name: 'Fat-Free Mass Index', category: 'Health',
    keywords: ['ffmi', 'muscle', 'lean mass'],
    description: 'FFMI from weight, body fat %, and height.',
    inputs: [
      { id: 'kg', label: 'Weight (kg)', type: 'number', default: 80 },
      { id: 'bf', label: 'Body Fat (%)', type: 'number', default: 15 },
      { id: 'h', label: 'Height (m)', type: 'number', default: 1.8, step: 0.01 },
    ],
    compute: ({ kg, bf, h }) => {
      const lean = kg * (1 - bf / 100);
      const ffmi = lean / (h * h);
      return `Lean mass: ${fmt(lean, 1)} kg\nFFMI: ${fmt(ffmi, 2)}\nNormalized: ${fmt(ffmi + 6.1 * (1.8 - h), 2)}`;
    },
  },

  // ============ MATH EXPANSION (13) ============
  {
    id: 'slope-two-points', name: 'Slope from Two Points', category: 'Math',
    keywords: ['slope', 'line', 'two points'],
    description: 'Slope m = (y₂ − y₁) / (x₂ − x₁).',
    inputs: [
      { id: 'x1', label: 'x₁', type: 'number', default: 0 },
      { id: 'y1', label: 'y₁', type: 'number', default: 0 },
      { id: 'x2', label: 'x₂', type: 'number', default: 4 },
      { id: 'y2', label: 'y₂', type: 'number', default: 6 },
    ],
    compute: ({ x1, y1, x2, y2 }) => {
      if (x1 === x2) return 'Slope: undefined (vertical line)';
      const m = (y2 - y1) / (x2 - x1);
      const b = y1 - m * x1;
      return `Slope m: ${fmt(m, 4)}\nEquation: y = ${fmt(m, 4)}x + ${fmt(b, 4)}`;
    },
  },
  {
    id: 'distance-two-points', name: 'Distance Between Points', category: 'Math',
    keywords: ['distance formula', 'euclidean'],
    description: '√((x₂−x₁)² + (y₂−y₁)²).',
    inputs: [
      { id: 'x1', label: 'x₁', type: 'number', default: 0 },
      { id: 'y1', label: 'y₁', type: 'number', default: 0 },
      { id: 'x2', label: 'x₂', type: 'number', default: 3 },
      { id: 'y2', label: 'y₂', type: 'number', default: 4 },
    ],
    compute: ({ x1, y1, x2, y2 }) => `Distance: ${fmt(Math.hypot(x2 - x1, y2 - y1), 4)}`,
  },
  {
    id: 'midpoint', name: 'Midpoint of a Segment', category: 'Math',
    keywords: ['midpoint', 'average point'],
    description: 'Midpoint = ((x₁+x₂)/2, (y₁+y₂)/2).',
    inputs: [
      { id: 'x1', label: 'x₁', type: 'number', default: 2 },
      { id: 'y1', label: 'y₁', type: 'number', default: 3 },
      { id: 'x2', label: 'x₂', type: 'number', default: 8 },
      { id: 'y2', label: 'y₂', type: 'number', default: 7 },
    ],
    compute: ({ x1, y1, x2, y2 }) => `Midpoint: (${fmt((x1 + x2) / 2, 4)}, ${fmt((y1 + y2) / 2, 4)})`,
  },
  {
    id: 'factorial', name: 'Factorial n!', category: 'Math',
    keywords: ['factorial', 'n!'],
    description: 'n! = 1 × 2 × … × n.',
    inputs: [{ id: 'n', label: 'n', type: 'number', default: 10 }],
    compute: ({ n }) => {
      if (n < 0 || !Number.isInteger(n)) return { error: 'n must be a non-negative integer.' };
      if (n > 170) return { error: 'n too large (would overflow).' };
      let f = 1;
      for (let i = 2; i <= n; i++) f *= i;
      return `${n}! = ${f.toLocaleString()}`;
    },
  },
  {
    id: 'permutations', name: 'Permutations (nPr)', category: 'Math',
    keywords: ['permutations', 'npr'],
    description: 'Ordered arrangements: n! / (n−r)!.',
    inputs: [
      { id: 'n', label: 'n', type: 'number', default: 10 },
      { id: 'r', label: 'r', type: 'number', default: 3 },
    ],
    compute: ({ n, r }) => {
      if (r > n || n < 0 || r < 0) return { error: 'Require 0 ≤ r ≤ n.' };
      let p = 1;
      for (let i = 0; i < r; i++) p *= (n - i);
      return `P(${n},${r}) = ${p.toLocaleString()}`;
    },
  },
  {
    id: 'combinations', name: 'Combinations (nCr)', category: 'Math',
    keywords: ['combinations', 'ncr', 'binomial coefficient'],
    description: 'Unordered choices: n! / (r!(n−r)!).',
    inputs: [
      { id: 'n', label: 'n', type: 'number', default: 10 },
      { id: 'r', label: 'r', type: 'number', default: 3 },
    ],
    compute: ({ n, r }) => {
      if (r > n || n < 0 || r < 0) return { error: 'Require 0 ≤ r ≤ n.' };
      r = Math.min(r, n - r);
      let c = 1;
      for (let i = 0; i < r; i++) c = c * (n - i) / (i + 1);
      return `C(${n},${r}) = ${fmt(c, 0)}`;
    },
  },
  {
    id: 'binomial-prob', name: 'Binomial Probability', category: 'Math',
    keywords: ['binomial', 'probability'],
    description: 'P(X=k) for n trials, success probability p.',
    inputs: [
      { id: 'n', label: 'Trials (n)', type: 'number', default: 10 },
      { id: 'k', label: 'Successes (k)', type: 'number', default: 3 },
      { id: 'p', label: 'Probability p', type: 'number', default: 0.5, step: 0.01 },
    ],
    compute: ({ n, k, p }) => {
      if (k > n || n < 0 || k < 0 || p < 0 || p > 1) return { error: 'Invalid inputs.' };
      let c = 1;
      for (let i = 0; i < Math.min(k, n - k); i++) c = c * (n - i) / (i + 1);
      const prob = c * Math.pow(p, k) * Math.pow(1 - p, n - k);
      return `P(X=${k}) = ${fmt(prob, 6)}\n≈ ${fmt(prob * 100, 4)}%`;
    },
  },
  {
    id: 'scientific-notation', name: 'Scientific Notation', category: 'Math',
    keywords: ['scientific notation', 'exponent'],
    description: 'Express a number as a × 10ᵇ.',
    inputs: [{ id: 'x', label: 'Number', type: 'number', default: 12345 }],
    compute: ({ x }) => {
      if (x === 0) return '0 × 10⁰';
      const e = Math.floor(Math.log10(Math.abs(x)));
      const a = x / Math.pow(10, e);
      return `${fmt(a, 6)} × 10^${e}\n= ${x.toExponential(6)}`;
    },
  },
  {
    id: 'cube-root', name: 'Cube Root', category: 'Math',
    keywords: ['cube root'],
    description: '∛x for any real x.',
    inputs: [{ id: 'x', label: 'x', type: 'number', default: 27 }],
    compute: ({ x }) => `∛${x} = ${fmt(Math.cbrt(x), 6)}`,
  },
  {
    id: 'power', name: 'Exponent (xⁿ)', category: 'Math',
    keywords: ['power', 'exponent'],
    description: 'Raise x to the n-th power.',
    inputs: [
      { id: 'x', label: 'x (base)', type: 'number', default: 2 },
      { id: 'n', label: 'n (exponent)', type: 'number', default: 10 },
    ],
    compute: ({ x, n }) => `${x}^${n} = ${fmt(Math.pow(x, n), 6)}`,
  },
  {
    id: 'trig-basic', name: 'Trig (sin / cos / tan)', category: 'Math',
    keywords: ['sin', 'cos', 'tan', 'trigonometry'],
    description: 'Evaluate sin, cos, tan of an angle.',
    inputs: [
      { id: 'angle', label: 'Angle', type: 'number', default: 30 },
      { id: 'unit', label: 'Unit', type: 'select', default: 'deg', options: [{ value: 'deg', label: 'Degrees' }, { value: 'rad', label: 'Radians' }] },
    ],
    compute: ({ angle, unit }) => {
      const r = unit === 'deg' ? angle * Math.PI / 180 : angle;
      return `sin: ${fmt(Math.sin(r), 6)}\ncos: ${fmt(Math.cos(r), 6)}\ntan: ${fmt(Math.tan(r), 6)}`;
    },
  },
  {
    id: 'inverse-trig', name: 'Inverse Trig (asin / acos / atan)', category: 'Math',
    keywords: ['arcsin', 'arccos', 'arctan', 'inverse trig'],
    description: 'Arc sine / cosine / tangent.',
    inputs: [
      { id: 'x', label: 'Value', type: 'number', default: 0.5, step: 0.01 },
      { id: 'fn', label: 'Function', type: 'select', default: 'asin', options: [{ value: 'asin', label: 'arcsin' }, { value: 'acos', label: 'arccos' }, { value: 'atan', label: 'arctan' }] },
    ],
    compute: ({ x, fn }) => {
      if ((fn === 'asin' || fn === 'acos') && (x < -1 || x > 1)) return { error: 'Value must be in [-1, 1].' };
      const r = fn === 'asin' ? Math.asin(x) : fn === 'acos' ? Math.acos(x) : Math.atan(x);
      return `${fn}(${x}) = ${fmt(r, 6)} rad\n= ${fmt(r * 180 / Math.PI, 4)}°`;
    },
  },
  {
    id: 'right-triangle-trig', name: 'Right Triangle (SOHCAHTOA)', category: 'Math',
    keywords: ['sohcahtoa', 'right triangle trig', 'opposite adjacent'],
    description: 'Given an angle and one side, solve the right triangle.',
    inputs: [
      { id: 'angle', label: 'Angle (°)', type: 'number', default: 30 },
      { id: 'side', label: 'Known Side Length', type: 'number', default: 10 },
      { id: 'which', label: 'Side Is…', type: 'select', default: 'opp', options: [{ value: 'opp', label: 'Opposite' }, { value: 'adj', label: 'Adjacent' }, { value: 'hyp', label: 'Hypotenuse' }] },
    ],
    compute: ({ angle, side, which }) => {
      const r = angle * Math.PI / 180;
      let opp, adj, hyp;
      if (which === 'opp') { opp = side; hyp = side / Math.sin(r); adj = side / Math.tan(r); }
      else if (which === 'adj') { adj = side; hyp = side / Math.cos(r); opp = side * Math.tan(r); }
      else { hyp = side; opp = side * Math.sin(r); adj = side * Math.cos(r); }
      return `Opposite: ${fmt(opp, 4)}\nAdjacent: ${fmt(adj, 4)}\nHypotenuse: ${fmt(hyp, 4)}`;
    },
  },

  // ============ GEOMETRY EXPANSION (8) ============
  {
    id: 'cone-volume', name: 'Cone Volume', category: 'Geometry',
    keywords: ['cone', 'volume'],
    description: 'V = (1/3)πr²h.',
    inputs: [
      { id: 'r', label: 'Radius', type: 'number', default: 3 },
      { id: 'h', label: 'Height', type: 'number', default: 8 },
    ],
    compute: ({ r, h }) => `Volume: ${fmt((1 / 3) * Math.PI * r * r * h, 4)}`,
  },
  {
    id: 'cone-surface', name: 'Cone Surface Area', category: 'Geometry',
    keywords: ['cone', 'surface area'],
    description: 'SA = πr(r + √(h² + r²)).',
    inputs: [
      { id: 'r', label: 'Radius', type: 'number', default: 3 },
      { id: 'h', label: 'Height', type: 'number', default: 8 },
    ],
    compute: ({ r, h }) => `Slant: ${fmt(Math.hypot(r, h), 4)}\nSurface area: ${fmt(Math.PI * r * (r + Math.hypot(r, h)), 4)}`,
  },
  {
    id: 'pyramid-volume', name: 'Pyramid Volume', category: 'Geometry',
    keywords: ['pyramid', 'volume'],
    description: 'V = (1/3) × base area × height.',
    inputs: [
      { id: 'l', label: 'Base Length', type: 'number', default: 5 },
      { id: 'w', label: 'Base Width', type: 'number', default: 5 },
      { id: 'h', label: 'Height', type: 'number', default: 9 },
    ],
    compute: ({ l, w, h }) => `Volume: ${fmt((1 / 3) * l * w * h, 4)}`,
  },
  {
    id: 'trapezoid-area', name: 'Trapezoid Area', category: 'Geometry',
    keywords: ['trapezoid', 'trapezium', 'area'],
    description: 'A = ½(a + b) × h.',
    inputs: [
      { id: 'a', label: 'Base a', type: 'number', default: 6 },
      { id: 'b', label: 'Base b', type: 'number', default: 10 },
      { id: 'h', label: 'Height', type: 'number', default: 4 },
    ],
    compute: ({ a, b, h }) => `Area: ${fmt(0.5 * (a + b) * h, 4)}`,
  },
  {
    id: 'parallelogram-area', name: 'Parallelogram Area', category: 'Geometry',
    keywords: ['parallelogram', 'area'],
    description: 'A = base × height.',
    inputs: [
      { id: 'b', label: 'Base', type: 'number', default: 8 },
      { id: 'h', label: 'Height', type: 'number', default: 5 },
    ],
    compute: ({ b, h }) => `Area: ${fmt(b * h, 4)}`,
  },
  {
    id: 'ellipse-area', name: 'Ellipse Area', category: 'Geometry',
    keywords: ['ellipse', 'oval', 'area'],
    description: 'A = πab.',
    inputs: [
      { id: 'a', label: 'Semi-axis a', type: 'number', default: 5 },
      { id: 'b', label: 'Semi-axis b', type: 'number', default: 3 },
    ],
    compute: ({ a, b }) => `Area: ${fmt(Math.PI * a * b, 4)}\nCircumference ≈ ${fmt(Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))), 4)}`,
  },
  {
    id: 'regular-polygon-area', name: 'Regular Polygon Area', category: 'Geometry',
    keywords: ['polygon', 'area', 'pentagon', 'hexagon'],
    description: 'A = ¼ n s² cot(π/n).',
    inputs: [
      { id: 'n', label: 'Sides', type: 'number', default: 6 },
      { id: 's', label: 'Side Length', type: 'number', default: 10 },
    ],
    compute: ({ n, s }) => {
      if (n < 3) return { error: 'Must have at least 3 sides.' };
      const a = 0.25 * n * s * s / Math.tan(Math.PI / n);
      return `Area: ${fmt(a, 4)}\nPerimeter: ${fmt(n * s, 4)}`;
    },
  },
  {
    id: 'sector-area', name: 'Circle Sector Area', category: 'Geometry',
    keywords: ['sector', 'arc', 'pie slice'],
    description: 'A = ½ r² θ (θ in radians).',
    inputs: [
      { id: 'r', label: 'Radius', type: 'number', default: 5 },
      { id: 'angle', label: 'Angle (°)', type: 'number', default: 60 },
    ],
    compute: ({ r, angle }) => {
      const t = angle * Math.PI / 180;
      return `Sector area: ${fmt(0.5 * r * r * t, 4)}\nArc length: ${fmt(r * t, 4)}`;
    },
  },

  // ============ CONVERSIONS EXPANSION (10) ============
  {
    id: 'celsius-fahrenheit', name: 'Celsius → Fahrenheit', category: 'Conversions',
    keywords: ['celsius', 'fahrenheit', 'temperature'],
    description: '°F = °C × 9/5 + 32.',
    inputs: [{ id: 'c', label: '°C', type: 'number', default: 20 }],
    compute: ({ c }) => `${fmt(c, 2)}°C = ${fmt(c * 9 / 5 + 32, 2)}°F`,
  },
  {
    id: 'fahrenheit-celsius', name: 'Fahrenheit → Celsius', category: 'Conversions',
    keywords: ['fahrenheit', 'celsius', 'temperature'],
    description: '°C = (°F − 32) × 5/9.',
    inputs: [{ id: 'f', label: '°F', type: 'number', default: 72 }],
    compute: ({ f }) => `${fmt(f, 2)}°F = ${fmt((f - 32) * 5 / 9, 2)}°C`,
  },
  {
    id: 'inches-cm', name: 'Inches → Centimeters', category: 'Conversions',
    keywords: ['inches', 'cm', 'length'],
    description: '1 in = 2.54 cm.',
    inputs: [{ id: 'x', label: 'Inches', type: 'number', default: 12 }],
    compute: ({ x }) => `${fmt(x, 2)} in = ${fmt(x * 2.54, 3)} cm`,
  },
  {
    id: 'cm-inches', name: 'Centimeters → Inches', category: 'Conversions',
    keywords: ['cm', 'inches', 'length'],
    description: '1 cm = 0.3937 in.',
    inputs: [{ id: 'x', label: 'cm', type: 'number', default: 30 }],
    compute: ({ x }) => `${fmt(x, 2)} cm = ${fmt(x / 2.54, 3)} in`,
  },
  {
    id: 'miles-km', name: 'Miles → Kilometers', category: 'Conversions',
    keywords: ['miles', 'km', 'distance'],
    description: '1 mi = 1.60934 km.',
    inputs: [{ id: 'x', label: 'Miles', type: 'number', default: 10 }],
    compute: ({ x }) => `${fmt(x, 2)} mi = ${fmt(x * 1.60934, 3)} km`,
  },
  {
    id: 'km-miles', name: 'Kilometers → Miles', category: 'Conversions',
    keywords: ['km', 'miles', 'distance'],
    description: '1 km = 0.62137 mi.',
    inputs: [{ id: 'x', label: 'km', type: 'number', default: 10 }],
    compute: ({ x }) => `${fmt(x, 2)} km = ${fmt(x / 1.60934, 3)} mi`,
  },
  {
    id: 'lbs-kg', name: 'Pounds → Kilograms', category: 'Conversions',
    keywords: ['lbs', 'kg', 'weight'],
    description: '1 lb = 0.45359 kg.',
    inputs: [{ id: 'x', label: 'Pounds', type: 'number', default: 150 }],
    compute: ({ x }) => `${fmt(x, 2)} lb = ${fmt(x * 0.453592, 3)} kg`,
  },
  {
    id: 'kg-lbs', name: 'Kilograms → Pounds', category: 'Conversions',
    keywords: ['kg', 'lbs', 'weight'],
    description: '1 kg = 2.20462 lb.',
    inputs: [{ id: 'x', label: 'kg', type: 'number', default: 70 }],
    compute: ({ x }) => `${fmt(x, 2)} kg = ${fmt(x * 2.20462, 3)} lb`,
  },
  {
    id: 'feet-meters', name: 'Feet → Meters', category: 'Conversions',
    keywords: ['feet', 'meters', 'length'],
    description: '1 ft = 0.3048 m.',
    inputs: [{ id: 'x', label: 'Feet', type: 'number', default: 6 }],
    compute: ({ x }) => `${fmt(x, 2)} ft = ${fmt(x * 0.3048, 3)} m`,
  },
  {
    id: 'meters-feet', name: 'Meters → Feet', category: 'Conversions',
    keywords: ['meters', 'feet', 'length'],
    description: '1 m = 3.28084 ft.',
    inputs: [{ id: 'x', label: 'Meters', type: 'number', default: 2 }],
    compute: ({ x }) => `${fmt(x, 2)} m = ${fmt(x * 3.28084, 3)} ft`,
  },

  // ============ TIME & PRODUCTIVITY EXPANSION (6) ============
  {
    id: 'business-days', name: 'Business Days Between Dates', category: 'Time',
    keywords: ['business days', 'weekdays', 'workdays'],
    description: 'Count weekdays (Mon–Fri) between two dates, inclusive.',
    inputs: [
      { id: 'start', label: 'Start', type: 'date', default: '2026-04-01' },
      { id: 'end', label: 'End', type: 'date', default: '2026-04-30' },
    ],
    compute: ({ start, end }) => {
      const a = new Date(start), b = new Date(end);
      if (isNaN(a) || isNaN(b)) return { error: 'Invalid dates.' };
      if (a > b) return { error: 'Start must be before end.' };
      let n = 0;
      for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
        const day = d.getDay();
        if (day !== 0 && day !== 6) n++;
      }
      return `Business days: ${n}\nTotal days: ${Math.round((b - a) / 86400000) + 1}`;
    },
  },
  {
    id: 'time-between', name: 'Hours Between Two Times', category: 'Time',
    keywords: ['time between', 'hours', 'shift'],
    description: 'Duration from start to end (24-hour input).',
    inputs: [
      { id: 'sh', label: 'Start Hour', type: 'number', default: 9 },
      { id: 'sm', label: 'Start Minute', type: 'number', default: 0 },
      { id: 'eh', label: 'End Hour', type: 'number', default: 17 },
      { id: 'em', label: 'End Minute', type: 'number', default: 30 },
    ],
    compute: ({ sh, sm, eh, em }) => {
      let mins = (eh * 60 + em) - (sh * 60 + sm);
      if (mins < 0) mins += 1440;
      return `${Math.floor(mins / 60)}h ${mins % 60}m\nTotal: ${fmt(mins / 60, 2)} hours`;
    },
  },
  {
    id: 'seconds-to-hms', name: 'Seconds → HH:MM:SS', category: 'Time',
    keywords: ['seconds', 'hms', 'duration'],
    description: 'Format a duration in seconds.',
    inputs: [{ id: 's', label: 'Seconds', type: 'number', default: 3725 }],
    compute: ({ s }) => {
      s = Math.floor(s);
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    },
  },
  {
    id: 'typing-wpm', name: 'Typing Speed (WPM)', category: 'Time',
    keywords: ['wpm', 'typing', 'words per minute'],
    description: 'Words per minute given typed characters and time.',
    inputs: [
      { id: 'chars', label: 'Characters Typed', type: 'number', default: 600 },
      { id: 'minutes', label: 'Minutes', type: 'number', default: 2 },
    ],
    compute: ({ chars, minutes }) => {
      if (minutes <= 0) return { error: 'Minutes must be > 0.' };
      return `WPM: ${fmt(chars / 5 / minutes, 1)}`;
    },
  },
  {
    id: 'read-time', name: 'Reading Time Estimator', category: 'Time',
    keywords: ['reading time', 'article', 'blog'],
    description: 'Estimate reading time (default 238 wpm).',
    inputs: [
      { id: 'words', label: 'Word Count', type: 'number', default: 1200 },
      { id: 'wpm', label: 'Reading Speed (wpm)', type: 'number', default: 238 },
    ],
    compute: ({ words, wpm }) => {
      if (wpm <= 0) return { error: 'wpm must be > 0.' };
      const min = words / wpm;
      return `${fmt(min, 1)} min\n(${Math.round(min * 60)} seconds)`;
    },
  },
  {
    id: 'kwh-cost', name: 'Electricity kWh Cost', category: 'Time',
    keywords: ['kwh', 'electricity', 'power cost'],
    description: 'Running cost of an appliance.',
    inputs: [
      { id: 'watts', label: 'Power (watts)', type: 'number', default: 60 },
      { id: 'hours', label: 'Hours per Day', type: 'number', default: 5 },
      { id: 'rate', label: 'Rate ($/kWh)', type: 'number', default: 0.15, step: 0.01 },
    ],
    compute: ({ watts, hours, rate }) => {
      const kwhDay = (watts / 1000) * hours;
      return `Per day: ${money(kwhDay * rate)}\nPer month: ${money(kwhDay * rate * 30)}\nPer year: ${money(kwhDay * rate * 365)}`;
    },
  },

  // ============ HOME & PRACTICAL EXPANSION (8) ============
  {
    id: 'tile-calc', name: 'Tile Quantity', category: 'Home',
    keywords: ['tile', 'flooring'],
    description: 'Tiles needed for a given floor area plus waste.',
    inputs: [
      { id: 'area', label: 'Floor Area (ft²)', type: 'number', default: 120 },
      { id: 'tile', label: 'Tile Area (ft²)', type: 'number', default: 1, step: 0.01 },
      { id: 'waste', label: 'Waste (%)', type: 'number', default: 10 },
    ],
    compute: ({ area, tile, waste }) => {
      if (tile <= 0) return { error: 'Tile area must be > 0.' };
      return `Tiles needed: ${Math.ceil((area / tile) * (1 + waste / 100))}`;
    },
  },
  {
    id: 'mulch-calc', name: 'Mulch Needed', category: 'Home',
    keywords: ['mulch', 'garden'],
    description: 'Cubic yards of mulch for a bed.',
    inputs: [
      { id: 'l', label: 'Length (ft)', type: 'number', default: 20 },
      { id: 'w', label: 'Width (ft)', type: 'number', default: 10 },
      { id: 'd', label: 'Depth (in)', type: 'number', default: 3 },
    ],
    compute: ({ l, w, d }) => {
      const yd3 = (l * w * (d / 12)) / 27;
      return `Volume: ${fmt(yd3, 2)} yd³\nBags (2 ft³): ${Math.ceil((l * w * (d / 12)) / 2)}`;
    },
  },
  {
    id: 'carpet-calc', name: 'Carpet Area', category: 'Home',
    keywords: ['carpet', 'flooring'],
    description: 'Carpet area with waste factor.',
    inputs: [
      { id: 'l', label: 'Length (ft)', type: 'number', default: 15 },
      { id: 'w', label: 'Width (ft)', type: 'number', default: 12 },
      { id: 'waste', label: 'Waste (%)', type: 'number', default: 10 },
    ],
    compute: ({ l, w, waste }) => {
      const ft2 = l * w * (1 + waste / 100);
      return `Square feet: ${fmt(ft2, 1)}\nSquare yards: ${fmt(ft2 / 9, 1)}`;
    },
  },
  {
    id: 'firewood-cord', name: 'Firewood Cord', category: 'Home',
    keywords: ['firewood', 'cord'],
    description: 'Fraction of a cord (128 ft³) in a stack.',
    inputs: [
      { id: 'l', label: 'Length (ft)', type: 'number', default: 8 },
      { id: 'h', label: 'Height (ft)', type: 'number', default: 4 },
      { id: 'd', label: 'Depth (ft)', type: 'number', default: 2 },
    ],
    compute: ({ l, h, d }) => {
      const ft3 = l * h * d;
      return `Volume: ${fmt(ft3, 1)} ft³\nCords: ${fmt(ft3 / 128, 3)}`;
    },
  },
  {
    id: 'ac-btu', name: 'AC BTU for Room', category: 'Home',
    keywords: ['ac', 'btu', 'air conditioner'],
    description: 'Rough BTU rating needed (20 BTU per ft²).',
    inputs: [
      { id: 'l', label: 'Length (ft)', type: 'number', default: 14 },
      { id: 'w', label: 'Width (ft)', type: 'number', default: 12 },
    ],
    compute: ({ l, w }) => `Room: ${fmt(l * w, 0)} ft²\nRecommended BTU: ${Math.ceil(l * w * 20).toLocaleString()}`,
  },
  {
    id: 'wallpaper-rolls', name: 'Wallpaper Rolls', category: 'Home',
    keywords: ['wallpaper', 'rolls'],
    description: 'Rolls needed given wall and roll coverage.',
    inputs: [
      { id: 'perimeter', label: 'Room Perimeter (ft)', type: 'number', default: 48 },
      { id: 'height', label: 'Wall Height (ft)', type: 'number', default: 8 },
      { id: 'roll', label: 'Coverage per Roll (ft²)', type: 'number', default: 56 },
    ],
    compute: ({ perimeter, height, roll }) => {
      if (roll <= 0) return { error: 'Roll coverage must be > 0.' };
      return `Rolls needed: ${Math.ceil((perimeter * height) / roll)}`;
    },
  },
  {
    id: 'grass-seed', name: 'Grass Seed Quantity', category: 'Home',
    keywords: ['lawn', 'grass seed', 'seeding'],
    description: 'Pounds of seed for a lawn at a chosen rate.',
    inputs: [
      { id: 'area', label: 'Lawn Area (ft²)', type: 'number', default: 2000 },
      { id: 'rate', label: 'Rate (lb per 1,000 ft²)', type: 'number', default: 4 },
    ],
    compute: ({ area, rate }) => `Seed needed: ${fmt((area / 1000) * rate, 2)} lb`,
  },
  {
    id: 'paint-cost', name: 'Paint Cost', category: 'Home',
    keywords: ['paint cost', 'paint'],
    description: 'Paint cost from wall area, coats, and coverage.',
    inputs: [
      { id: 'area', label: 'Wall Area (ft²)', type: 'number', default: 800 },
      { id: 'coats', label: 'Coats', type: 'number', default: 2 },
      { id: 'coverage', label: 'Coverage per Gallon (ft²)', type: 'number', default: 350 },
      { id: 'price', label: 'Price per Gallon ($)', type: 'number', default: 45 },
    ],
    compute: ({ area, coats, coverage, price }) => {
      if (coverage <= 0) return { error: 'Coverage must be > 0.' };
      const gal = Math.ceil((area * coats) / coverage);
      return `Gallons: ${gal}\nCost: ${money(gal * price)}`;
    },
  },

  // ============ AUTOMOTIVE & TRAVEL EXPANSION (6) ============
  {
    id: 'hp-to-kw', name: 'HP → kW', category: 'Travel',
    keywords: ['horsepower', 'kw', 'power'],
    description: '1 HP ≈ 0.7457 kW.',
    inputs: [{ id: 'hp', label: 'Horsepower', type: 'number', default: 200 }],
    compute: ({ hp }) => `${fmt(hp, 2)} HP = ${fmt(hp * 0.7457, 3)} kW`,
  },
  {
    id: 'kw-to-hp', name: 'kW → HP', category: 'Travel',
    keywords: ['kw', 'horsepower', 'power'],
    description: '1 kW ≈ 1.341 HP.',
    inputs: [{ id: 'kw', label: 'kW', type: 'number', default: 150 }],
    compute: ({ kw }) => `${fmt(kw, 2)} kW = ${fmt(kw * 1.341, 3)} HP`,
  },
  {
    id: 'vehicle-depreciation', name: 'Vehicle Depreciation', category: 'Travel',
    keywords: ['depreciation', 'car value'],
    description: 'Vehicle value after N years at a fixed annual depreciation rate.',
    inputs: [
      { id: 'price', label: 'Original Price ($)', type: 'number', default: 35000 },
      { id: 'rate', label: 'Depreciation Rate (% / yr)', type: 'number', default: 15 },
      { id: 'years', label: 'Years', type: 'number', default: 5 },
    ],
    compute: ({ price, rate, years }) => {
      const v = price * Math.pow(1 - rate / 100, years);
      return `Value after ${years} yr: ${money(v)}\nLost: ${money(price - v)}`;
    },
  },
  {
    id: 'driving-time', name: 'Driving Time', category: 'Travel',
    keywords: ['driving', 'eta', 'travel time'],
    description: 'Time = distance / speed.',
    inputs: [
      { id: 'distance', label: 'Distance (mi)', type: 'number', default: 300 },
      { id: 'speed', label: 'Average Speed (mph)', type: 'number', default: 65 },
    ],
    compute: ({ distance, speed }) => {
      if (speed <= 0) return { error: 'Speed must be > 0.' };
      const h = distance / speed;
      const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      return `${hh}h ${mm}m\nTotal: ${fmt(h, 2)} hours`;
    },
  },
  {
    id: 'trip-gas', name: 'Gas Needed for Trip', category: 'Travel',
    keywords: ['gas', 'trip', 'fuel', 'gallons'],
    description: 'Gallons of fuel a trip will require.',
    inputs: [
      { id: 'distance', label: 'Distance (mi)', type: 'number', default: 600 },
      { id: 'mpg', label: 'MPG', type: 'number', default: 30 },
    ],
    compute: ({ distance, mpg }) => {
      if (mpg <= 0) return { error: 'MPG must be > 0.' };
      return `Gallons needed: ${fmt(distance / mpg, 2)}`;
    },
  },
  {
    id: 'mpg-savings', name: 'MPG Upgrade Savings', category: 'Travel',
    keywords: ['mpg savings', 'fuel savings'],
    description: 'Annual fuel savings from a higher-MPG vehicle.',
    inputs: [
      { id: 'miles', label: 'Annual Miles', type: 'number', default: 12000 },
      { id: 'old', label: 'Old MPG', type: 'number', default: 22 },
      { id: 'new', label: 'New MPG', type: 'number', default: 35 },
      { id: 'price', label: 'Gas Price ($/gal)', type: 'number', default: 3.5, step: 0.01 },
    ],
    compute: ({ miles, old, new: nw, price }) => {
      if (old <= 0 || nw <= 0) return { error: 'MPG values must be > 0.' };
      const saved = (miles / old - miles / nw) * price;
      return `Annual savings: ${money(saved)}\n5-year savings: ${money(saved * 5)}`;
    },
  },

  // ============ COOKING & FOOD (8) ============
  {
    id: 'recipe-scale', name: 'Recipe Scaling', category: 'Cooking',
    keywords: ['recipe', 'scale', 'servings'],
    description: 'Scale an ingredient amount for a new serving count.',
    inputs: [
      { id: 'amount', label: 'Original Amount', type: 'number', default: 2, step: 0.25 },
      { id: 'orig', label: 'Original Servings', type: 'number', default: 4 },
      { id: 'want', label: 'Desired Servings', type: 'number', default: 6 },
    ],
    compute: ({ amount, orig, want }) => {
      if (orig <= 0) return { error: 'Original servings must be > 0.' };
      return `Scaled amount: ${fmt((amount * want) / orig, 4)}`;
    },
  },
  {
    id: 'cups-to-ml', name: 'Cups → Milliliters', category: 'Cooking',
    keywords: ['cups', 'ml', 'milliliters'],
    description: '1 US cup = 236.588 mL.',
    inputs: [{ id: 'cups', label: 'Cups', type: 'number', default: 1, step: 0.25 }],
    compute: ({ cups }) => `${fmt(cups, 2)} cups = ${fmt(cups * 236.588, 2)} mL`,
  },
  {
    id: 'tbsp-tsp', name: 'Tablespoons ↔ Teaspoons', category: 'Cooking',
    keywords: ['tbsp', 'tsp', 'teaspoons'],
    description: '1 tbsp = 3 tsp.',
    inputs: [
      { id: 'x', label: 'Amount', type: 'number', default: 2 },
      { id: 'from', label: 'From', type: 'select', default: 'tbsp', options: [{ value: 'tbsp', label: 'Tablespoons' }, { value: 'tsp', label: 'Teaspoons' }] },
    ],
    compute: ({ x, from }) => from === 'tbsp' ? `${x} tbsp = ${fmt(x * 3, 3)} tsp` : `${x} tsp = ${fmt(x / 3, 3)} tbsp`,
  },
  {
    id: 'oven-temp', name: 'Oven Temperature Conversion', category: 'Cooking',
    keywords: ['oven', 'temperature', 'gas mark', 'celsius', 'fahrenheit'],
    description: 'Convert oven temperature between °F, °C, and gas mark.',
    inputs: [
      { id: 't', label: 'Temperature', type: 'number', default: 350 },
      { id: 'unit', label: 'Unit', type: 'select', default: 'f', options: [{ value: 'f', label: '°F' }, { value: 'c', label: '°C' }] },
    ],
    compute: ({ t, unit }) => {
      const f = unit === 'f' ? t : t * 9 / 5 + 32;
      const c = unit === 'c' ? t : (t - 32) * 5 / 9;
      const gas = Math.max(1, Math.min(9, Math.round((f - 275) / 25 + 1)));
      return `${fmt(f, 0)}°F\n${fmt(c, 0)}°C\nGas mark ${gas}`;
    },
  },
  {
    id: 'pizza-value', name: 'Pizza Size Value', category: 'Cooking',
    keywords: ['pizza', 'value', 'area per dollar'],
    description: 'Area per dollar — which pizza size is the better deal.',
    inputs: [
      { id: 'diameter', label: 'Pizza Diameter (in)', type: 'number', default: 14 },
      { id: 'price', label: 'Price ($)', type: 'number', default: 18 },
    ],
    compute: ({ diameter, price }) => {
      if (price <= 0) return { error: 'Price must be > 0.' };
      const area = Math.PI * Math.pow(diameter / 2, 2);
      return `Area: ${fmt(area, 1)} in²\nPer dollar: ${fmt(area / price, 2)} in²/$\nPer square inch: ${money(price / area)}`;
    },
  },
  {
    id: 'coffee-ratio', name: 'Coffee-to-Water Ratio', category: 'Cooking',
    keywords: ['coffee', 'ratio', 'brew'],
    description: 'Grounds to brew a target volume of coffee.',
    inputs: [
      { id: 'water', label: 'Water (g or mL)', type: 'number', default: 500 },
      { id: 'ratio', label: 'Ratio (1:N)', type: 'number', default: 16 },
    ],
    compute: ({ water, ratio }) => {
      if (ratio <= 0) return { error: 'Ratio must be > 0.' };
      return `Coffee grounds: ${fmt(water / ratio, 1)} g`;
    },
  },
  {
    id: 'butter-oil', name: 'Butter → Oil Substitute', category: 'Cooking',
    keywords: ['butter', 'oil', 'baking substitute'],
    description: 'Use ¾ the amount of oil when swapping for butter.',
    inputs: [{ id: 'butter', label: 'Butter (cups)', type: 'number', default: 1, step: 0.25 }],
    compute: ({ butter }) => `Use ${fmt(butter * 0.75, 3)} cups of oil\n(${fmt(butter * 12, 1)} tbsp oil)`,
  },
  {
    id: 'serving-cost', name: 'Cost per Serving', category: 'Cooking',
    keywords: ['serving', 'cost per serving', 'meal cost'],
    description: 'Cost per serving for a recipe.',
    inputs: [
      { id: 'total', label: 'Total Recipe Cost ($)', type: 'number', default: 18, step: 0.01 },
      { id: 'servings', label: 'Servings', type: 'number', default: 6 },
    ],
    compute: ({ total, servings }) => {
      if (servings <= 0) return { error: 'Servings must be > 0.' };
      return `Per serving: ${money(total / servings)}`;
    },
  },

  // ============ TECH & DIGITAL EXPANSION (6) ============
  {
    id: 'ppi', name: 'Pixel Density (PPI)', category: 'Tech',
    keywords: ['ppi', 'dpi', 'screen'],
    description: 'Pixels per inch from resolution and diagonal size.',
    inputs: [
      { id: 'w', label: 'Width (pixels)', type: 'number', default: 2560 },
      { id: 'h', label: 'Height (pixels)', type: 'number', default: 1440 },
      { id: 'diag', label: 'Diagonal (inches)', type: 'number', default: 27 },
    ],
    compute: ({ w, h, diag }) => {
      if (diag <= 0) return { error: 'Diagonal must be > 0.' };
      return `PPI: ${fmt(Math.hypot(w, h) / diag, 1)}`;
    },
  },
  {
    id: 'aspect-ratio', name: 'Aspect Ratio', category: 'Tech',
    keywords: ['aspect ratio', 'resolution'],
    description: 'Simplify a width:height ratio.',
    inputs: [
      { id: 'w', label: 'Width', type: 'number', default: 1920 },
      { id: 'h', label: 'Height', type: 'number', default: 1080 },
    ],
    compute: ({ w, h }) => {
      const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
      const g = gcd(Math.abs(Math.round(w)), Math.abs(Math.round(h))) || 1;
      return `Aspect ratio: ${Math.round(w) / g}:${Math.round(h) / g}\nDecimal: ${fmt(w / h, 4)}`;
    },
  },
  {
    id: 'download-time', name: 'Download Time', category: 'Tech',
    keywords: ['download time', 'bandwidth'],
    description: 'Time to transfer a file at a given speed.',
    inputs: [
      { id: 'size', label: 'File Size (MB)', type: 'number', default: 500 },
      { id: 'speed', label: 'Speed (Mbps)', type: 'number', default: 100 },
    ],
    compute: ({ size, speed }) => {
      if (speed <= 0) return { error: 'Speed must be > 0.' };
      const sec = (size * 8) / speed;
      return `${fmt(sec, 1)} seconds\n${fmt(sec / 60, 2)} minutes`;
    },
  },
  {
    id: 'upload-time', name: 'Upload Time', category: 'Tech',
    keywords: ['upload time', 'bandwidth'],
    description: 'Time to upload a file at a given speed.',
    inputs: [
      { id: 'size', label: 'File Size (GB)', type: 'number', default: 2, step: 0.1 },
      { id: 'speed', label: 'Upload Speed (Mbps)', type: 'number', default: 20 },
    ],
    compute: ({ size, speed }) => {
      if (speed <= 0) return { error: 'Speed must be > 0.' };
      const sec = (size * 1024 * 8) / speed;
      return `${fmt(sec, 0)} seconds\n${fmt(sec / 60, 2)} minutes\n${fmt(sec / 3600, 2)} hours`;
    },
  },
  {
    id: 'total-pixels', name: 'Total Pixels', category: 'Tech',
    keywords: ['total pixels', 'megapixels'],
    description: 'Total pixel count and megapixels.',
    inputs: [
      { id: 'w', label: 'Width', type: 'number', default: 4000 },
      { id: 'h', label: 'Height', type: 'number', default: 3000 },
    ],
    compute: ({ w, h }) => `Total pixels: ${(w * h).toLocaleString()}\nMegapixels: ${fmt(w * h / 1e6, 2)} MP`,
  },
  {
    id: 'backup-time', name: 'Backup Time', category: 'Tech',
    keywords: ['backup time', 'transfer'],
    description: 'Time to back up a dataset at a sustained write speed.',
    inputs: [
      { id: 'gb', label: 'Data Size (GB)', type: 'number', default: 500 },
      { id: 'mbps', label: 'Write Speed (MB/s)', type: 'number', default: 120 },
    ],
    compute: ({ gb, mbps }) => {
      if (mbps <= 0) return { error: 'Speed must be > 0.' };
      const sec = (gb * 1024) / mbps;
      return `${fmt(sec / 60, 1)} minutes\n${fmt(sec / 3600, 2)} hours`;
    },
  },

  // ============ SHOPPING & BUSINESS EXPANSION (5) ============
  {
    id: 'unit-price-compare', name: 'Unit Price Comparison', category: 'Shopping',
    keywords: ['unit price', 'best deal'],
    description: 'Per-unit price to compare two product sizes.',
    inputs: [
      { id: 'price1', label: 'Item 1 Price ($)', type: 'number', default: 5.99, step: 0.01 },
      { id: 'qty1', label: 'Item 1 Size', type: 'number', default: 16, step: 0.1 },
      { id: 'price2', label: 'Item 2 Price ($)', type: 'number', default: 9.49, step: 0.01 },
      { id: 'qty2', label: 'Item 2 Size', type: 'number', default: 32, step: 0.1 },
    ],
    compute: ({ price1, qty1, price2, qty2 }) => {
      if (qty1 <= 0 || qty2 <= 0) return { error: 'Sizes must be > 0.' };
      const u1 = price1 / qty1, u2 = price2 / qty2;
      const winner = u1 < u2 ? 'Item 1' : u1 > u2 ? 'Item 2' : 'Tie';
      return `Item 1: ${money(u1)} per unit\nItem 2: ${money(u2)} per unit\nBetter deal: ${winner}`;
    },
  },
  {
    id: 'pre-tax-price', name: 'Price Before Tax', category: 'Shopping',
    keywords: ['pre-tax', 'reverse tax'],
    description: 'Work out the pre-tax price from a total that includes sales tax.',
    inputs: [
      { id: 'total', label: 'Total Paid ($)', type: 'number', default: 42.8, step: 0.01 },
      { id: 'tax', label: 'Tax Rate (%)', type: 'number', default: 7 },
    ],
    compute: ({ total, tax }) => {
      const pre = total / (1 + tax / 100);
      return `Pre-tax: ${money(pre)}\nTax: ${money(total - pre)}`;
    },
  },
  {
    id: 'coupon-stack', name: 'Coupon + % Off', category: 'Shopping',
    keywords: ['coupon', 'discount', 'final price'],
    description: 'Final price after a flat coupon and a percentage discount.',
    inputs: [
      { id: 'price', label: 'Price ($)', type: 'number', default: 80, step: 0.01 },
      { id: 'pct', label: 'Percent Off (%)', type: 'number', default: 20 },
      { id: 'flat', label: 'Flat Coupon ($)', type: 'number', default: 5, step: 0.01 },
      { id: 'order', label: 'Apply Flat First?', type: 'select', default: 'pct', options: [{ value: 'pct', label: 'Percent first' }, { value: 'flat', label: 'Flat first' }] },
    ],
    compute: ({ price, pct, flat, order }) => {
      const final = order === 'pct'
        ? Math.max(0, price * (1 - pct / 100) - flat)
        : Math.max(0, (price - flat) * (1 - pct / 100));
      return `Final price: ${money(final)}\nSaved: ${money(price - final)}`;
    },
  },
  {
    id: 'rent-vs-buy-simple', name: 'Rent vs Buy (Monthly)', category: 'Shopping',
    keywords: ['rent vs buy', 'housing'],
    description: 'Compare a monthly rent payment to an estimated monthly cost of owning.',
    inputs: [
      { id: 'rent', label: 'Monthly Rent ($)', type: 'number', default: 2200 },
      { id: 'price', label: 'Home Price ($)', type: 'number', default: 400000 },
      { id: 'down', label: 'Down Payment ($)', type: 'number', default: 80000 },
      { id: 'rate', label: 'Mortgage Rate (%)', type: 'number', default: 7, step: 0.01 },
      { id: 'years', label: 'Term (years)', type: 'number', default: 30 },
      { id: 'other', label: 'Tax + Ins + HOA / mo ($)', type: 'number', default: 500 },
    ],
    compute: ({ rent, price, down, rate, years, other }) => {
      const p = price - down;
      const r = rate / 100 / 12, n = years * 12;
      const pi = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
      const own = pi + other;
      const diff = own - rent;
      return `Own (PITI est.): ${money(own)}\nRent: ${money(rent)}\nDifference: ${diff >= 0 ? 'Own costs ' + money(diff) + ' more' : 'Rent costs ' + money(-diff) + ' more'}`;
    },
  },
  {
    id: 'break-even-price', name: 'Break-Even Price per Unit', category: 'Shopping',
    keywords: ['break even price', 'pricing'],
    description: 'Minimum selling price to cover fixed + variable costs across a given volume.',
    inputs: [
      { id: 'fixed', label: 'Fixed Costs ($)', type: 'number', default: 5000 },
      { id: 'variable', label: 'Variable Cost per Unit ($)', type: 'number', default: 12, step: 0.01 },
      { id: 'units', label: 'Expected Units Sold', type: 'number', default: 500 },
    ],
    compute: ({ fixed, variable, units }) => {
      if (units <= 0) return { error: 'Units must be > 0.' };
      return `Break-even price: ${money(fixed / units + variable)}`;
    },
  },
);

if (typeof window !== 'undefined') window.CALCULATORS = CALCULATORS;
