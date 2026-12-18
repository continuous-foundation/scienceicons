// Tag and create a GitHub release for every workspace package version that has none yet.
// changesets v3 tags releases locally but neither pushes the tags nor tells
// changesets/action about them, so the Release workflow runs this after publishing.
//
//   bun ./scripts/github-releases.js [--dry-run] [commit]
//
// Without a commit it only releases tags that exist, locally (made by `changeset publish`
// in this run) or on origin, so a push to main that published nothing tags nothing.
// With a commit, missing tags are made there: use that to backfill a release by hand.
//
// Needs GH_TOKEN (or a logged-in gh) and push access to origin. Safe to rerun:
// a version that already has a release is skipped.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const commit = args.find((arg) => !arg.startsWith('--'));
const primary = 'scienceicons'; // its release is the one marked "Latest"

function run(cmd, args, options = {}) {
  return (execFileSync(cmd, args, { cwd: root, encoding: 'utf8', ...options }) ?? '').trim();
}

function succeeds(cmd, args) {
  try {
    execFileSync(cmd, args, { cwd: root, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

// The "## <version>" section of a changesets changelog, without its heading
function releaseNotes(dir, version) {
  const file = path.join(root, dir, 'CHANGELOG.md');
  if (!fs.existsSync(file)) return '';
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start === -1) return '';
  const end = lines.findIndex((line, i) => i > start && line.startsWith('## '));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

const { workspaces } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const sha = commit && run('git', ['rev-parse', `${commit}^{commit}`]);

for (const dir of workspaces) {
  const { name, version } = JSON.parse(
    fs.readFileSync(path.join(root, dir, 'package.json'), 'utf8'),
  );
  const tag = `${name}@${version}`;
  if (succeeds('gh', ['release', 'view', tag])) {
    console.log(`${tag}: release exists`);
    continue;
  }
  const local = succeeds('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`]);
  const remote = !!run('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`]);
  if (!local && !remote && !sha) {
    console.log(`${tag}: no tag and no commit given, skipping`);
    continue;
  }
  const where = remote ? 'existing tag' : local ? 'local tag' : `new tag on ${sha.slice(0, 7)}`;
  if (dryRun) {
    console.log(`${tag}: would release ${where} with notes:\n${releaseNotes(dir, version)}\n`);
    continue;
  }
  if (!remote) {
    if (!local) run('git', ['tag', tag, sha]);
    run('git', ['push', 'origin', `refs/tags/${tag}`], { stdio: 'inherit' });
  }
  const notes = releaseNotes(dir, version) || `Released ${tag}.`;
  run(
    'gh',
    [
      'release',
      'create',
      tag,
      '--verify-tag',
      '--title',
      tag,
      '--notes-file',
      '-',
      `--latest=${name === primary}`,
    ],
    { input: notes },
  );
  console.log(`${tag}: released`);
}
