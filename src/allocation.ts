export {};

const canvas = document.querySelector<HTMLCanvasElement>("#allocation-canvas")!;
const ctx = canvas.getContext("2d")!;
const readout = document.querySelector<HTMLParagraphElement>(
  "#allocation-readout",
)!;

const CREW_SIZE = 6;
const SUPPLIES_PER_PRODUCER = 3;
const SUPPLY_NEED_PER_CREW = 1;
const STARTING_PRODUCERS = 2;
const BAR_PX_PER_SUPPLY = 14;
const ROW_X = 18;
const ROW_LABEL_TOP = 102;
const ROW_SPACING = 52;
const BAR_OFFSET = 8;
const BAR_HEIGHT = 20;

interface ShiftReport {
  supplyProducers: number;
  crewSize: number;
  production: number;
  consumption: number;
  balance: number;
}

interface SupplyRow {
  label: string;
  color: string;
  valueOf: (report: ShiftReport) => number;
}

const SUPPLY_ROWS: SupplyRow[] = [
  {
    label: "Production",
    color: "#27766b",
    valueOf: (r) => r.production,
  },
  {
    label: "Consumption",
    color: "#a44d23",
    valueOf: (r) => r.consumption,
  },
];

let supplyProducers = STARTING_PRODUCERS;

function renderShift() {
  const report = calculateShift(supplyProducers);
  drawSupplyReport(report);
  renderReadout(report);
}

function clampProducers(count: number): number {
  return Math.min(CREW_SIZE, Math.max(0, count));
}

function calculateShift(supplyProducers: number): ShiftReport {
  const production = supplyProducers * SUPPLIES_PER_PRODUCER;
  const consumption = CREW_SIZE * SUPPLY_NEED_PER_CREW;
  const balance = production - consumption;

  return {
    supplyProducers: supplyProducers,
    crewSize: CREW_SIZE,
    production: production,
    consumption: consumption,
    balance: balance,
  };
}

function drawCrewRoster(report: ShiftReport) {
  for (let crewIndex = 0; crewIndex < report.crewSize; crewIndex++) {
    ctx.fillStyle = crewIndex < report.supplyProducers ? "#27766b" : "#c9d2c9";
    ctx.fillRect(18 + crewIndex * 45, 16, 36, 36);
    ctx.fillStyle = crewIndex < report.supplyProducers ? "#ffffff" : "#233e43";
    ctx.font = "16px system-ui";
    ctx.fillText(String(crewIndex + 1), 31 + crewIndex * 45, 40);
  }
}

function drawSupplyReport(report: ShiftReport) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCrewRoster(report);
  ctx.fillStyle = "#233e43";
  ctx.font = "14px system-ui";
  ctx.fillText(
    `Producers: ${report.supplyProducers} / ${report.crewSize}`,
    ROW_X,
    76,
  );
  SUPPLY_ROWS.forEach((row, index) => {
    const labelY = ROW_LABEL_TOP + index * ROW_SPACING;
    const value = row.valueOf(report);

    ctx.fillStyle = "#233e43";
    ctx.fillText(`${row.label}: ${value}`, ROW_X, labelY);

    ctx.fillStyle = row.color;
    ctx.fillRect(
      ROW_X,
      labelY + BAR_OFFSET,
      value * BAR_PX_PER_SUPPLY,
      BAR_HEIGHT,
    );
  });
}

function formatBalance(balance: number): string {
  return `${balance > 0 ? "+" : ""}${balance}`;
}

function renderReadout(report: ShiftReport) {
  readout.textContent =
    `Assigned: ${report.supplyProducers}/${report.crewSize} · Production: ${report.production} · Consumption: ${report.consumption} · Balance: ${
      formatBalance(report.balance)
    }`;
}

document.querySelector<HTMLButtonElement>("#allocation-less")!.onclick = () => {
  supplyProducers = clampProducers(supplyProducers - 1);
  renderShift();
};
document.querySelector<HTMLButtonElement>("#allocation-more")!.onclick = () => {
  supplyProducers = clampProducers(supplyProducers + 1);
  renderShift();
};
document.querySelector<HTMLButtonElement>("#allocation-reset")!.onclick =
  () => {
    supplyProducers = STARTING_PRODUCERS;
    renderShift();
  };
renderShift();
