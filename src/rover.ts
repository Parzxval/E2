export {};

const canvas = document.querySelector<HTMLCanvasElement>("#rover-canvas")!;
const ctx = canvas.getContext("2d")!;
const readout = document.querySelector<HTMLParagraphElement>("#rover-readout")!;
const pendingList = document.querySelector<HTMLOListElement>("#rover-pending")!;
const queueStatus = document.querySelector<HTMLParagraphElement>(
  "#rover-queue-status",
)!;
const runButton = document.querySelector<HTMLButtonElement>("#rover-run")!;
const clearButton = document.querySelector<HTMLButtonElement>("#rover-clear")!;
const GRID_SIZE = 5;
interface Direction {
  name: string;
  dx: number;
  dy: number;
}

const DIRECTIONS: Direction[] = [
  { name: "North", dx: 0, dy: -1 },
  { name: "East", dx: 1, dy: 0 },
  { name: "South", dx: 0, dy: 1 },
  { name: "West", dx: -1, dy: 0 },
];

function clampToGrid(value: number): number {
  return Math.min(GRID_SIZE - 1, Math.max(0, value));
}
let x = 2;
let y = 2;
let directionIndex = 0;

interface Command {
  label: string;
  execute: () => void;
}

const FORWARD_COMMAND: Command = {
  label: "Forward",
  execute: () => {
    const heading = DIRECTIONS[directionIndex];
    x = clampToGrid(x + heading.dx);
    y = clampToGrid(y + heading.dy);
  },
};

const RIGHT_COMMAND: Command = {
  label: "Right",
  execute: () => {
    directionIndex = (directionIndex + 1) % DIRECTIONS.length;
  },
};

let pendingCommands: Command[] = [];

function renderQueue() {
  pendingList.replaceChildren();
  pendingCommands.forEach((command) => {
    const li = document.createElement("li");
    li.textContent = command.label;
    pendingList.append(li);
  });
  queueStatus.textContent = pendingCommands.length === 0
    ? "Empty"
    : `${pendingCommands.length} pending`;
  runButton.disabled = pendingCommands.length === 0;
  clearButton.disabled = pendingCommands.length === 0;
}

function drawRover() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#718881";
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let column = 0; column < GRID_SIZE; column++) {
      ctx.strokeRect(10 + column * 56, 10 + row * 56, 56, 56);
    }
  }
  ctx.save();
  ctx.translate(38 + x * 56, 38 + y * 56);
  ctx.rotate(directionIndex * Math.PI / 2);
  ctx.fillStyle = "#27766b";
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(17, 16);
  ctx.lineTo(-17, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  readout.textContent = `Position: (${x}, ${y}) · Facing: ${
    DIRECTIONS[directionIndex].name
  }`;
}

document.querySelector<HTMLButtonElement>("#rover-forward")!.onclick = () => {
  pendingCommands.push(FORWARD_COMMAND);
  renderQueue();
};
document.querySelector<HTMLButtonElement>("#rover-right")!.onclick = () => {
  pendingCommands.push(RIGHT_COMMAND);
  renderQueue();
};
document.querySelector<HTMLButtonElement>("#rover-reset")!.onclick = () => {
  x = 2;
  y = 2;
  directionIndex = 0;
  pendingCommands = [];
  drawRover();
  renderQueue();
};
runButton.onclick = () => {
  pendingCommands.forEach((command) => command.execute());
  pendingCommands = [];
  drawRover();
  renderQueue();
};
clearButton.onclick = () => {
  pendingCommands = [];
  renderQueue();
};
drawRover();
renderQueue();
