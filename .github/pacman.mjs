// Draws the contribution graph as a Pac-Man game, once for light and once for dark mode.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ArcadeRenderer } from 'pacman-contribution-graph';

function draw(gameTheme) {
  return new Promise((resolve, reject) => {
    let svg = '';
    new ArcadeRenderer({
      game: 'pacman',
      platform: 'github',
      username: process.env.GITHUB_REPOSITORY_OWNER,
      githubSettings: { accessToken: process.env.GITHUB_TOKEN },
      gameTheme,
      svgCallback: (result) => { svg = result; },
      gameOverCallback: () => resolve(svg),
    }).start().catch(reject);
  });
}

mkdirSync('dist', { recursive: true });
writeFileSync('dist/pacman-light.svg', await draw('github'));
writeFileSync('dist/pacman-dark.svg', await draw('github-dark'));
