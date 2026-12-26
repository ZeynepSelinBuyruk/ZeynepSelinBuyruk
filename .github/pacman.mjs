// Draws a Pac-Man game on a full green board, once for light and once for dark mode.
// The board is made up for the game. It does not show my real contributions.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ArcadeRenderer } from 'pacman-contribution-graph';

const WEEKS = 53;
const GAMES = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

// The brightest squares are the power pellets that let Pac-Man eat the ghosts.
const POWER_PELLETS = new Set(['2-1', '2-5', '15-3', '26-0', '26-6', '37-3', '50-1', '50-5']);

function levelAt(week, day) {
  return POWER_PELLETS.has(`${week}-${day}`) ? 'FOURTH_QUARTILE' : 'SECOND_QUARTILE';
}

function greenBoard() {
  const today = new Date();
  const saturday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 6 - today.getUTCDay());
  const firstDay = saturday - (WEEKS * 7 - 1) * DAY_MS;

  return Array.from({ length: WEEKS }, (_, week) => ({
    contributionDays: Array.from({ length: 7 }, (_, day) => ({
      date: new Date(firstDay + (week * 7 + day) * DAY_MS).toISOString().slice(0, 10),
      contributionCount: 1,
      contributionLevel: levelAt(week, day),
    })),
  }));
}

// The package can only read its board from GitHub, so hand it ours instead. Nothing goes over the network.
globalThis.fetch = async () =>
  Response.json({
    data: { user: { contributionsCollection: { contributionCalendar: { weeks: greenBoard() } } } },
  });

function play(gameTheme) {
  return new Promise((resolve, reject) => {
    let svg = '';
    let steps = 0;
    new ArcadeRenderer({
      game: 'pacman',
      platform: 'github',
      username: 'player',
      githubSettings: { accessToken: 'unused' },
      gameTheme,
      showMonthLabels: false,
      svgCallback: (result) => { svg = result; },
      gameStatsCallback: (stats) => { steps = stats.steps; },
      gameOverCallback: () => resolve({ svg, steps }),
    }).start().catch(reject);
  });
}

// The ghosts move at random, so play a few games and keep the one that clears the board in the fewest moves.
async function draw(gameTheme) {
  let best;
  for (let i = 0; i < GAMES; i++) {
    const game = await play(gameTheme);
    if (!best || game.steps < best.steps) best = game;
  }
  return best.svg;
}

mkdirSync('dist', { recursive: true });
writeFileSync('dist/pacman-light.svg', await draw('github'));
writeFileSync('dist/pacman-dark.svg', await draw('github-dark'));
