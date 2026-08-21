'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  run: runPortDenylist,
  isFrameworkSourceProject,
} = require('../../../.aiox-core/core/doctor/checks/port-denylist');
const { run: runGitHooks } = require('../../../.aiox-core/core/doctor/checks/git-hooks');

describe('port-denylist doctor scope', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'aiox-port-scope-'));
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  test('skips consumer applications that contain generated product agents', async () => {
    fs.writeFileSync(
      path.join(tempRoot, 'package.json'),
      JSON.stringify({ name: 'consumer-app' }),
    );
    const generatedDir = path.join(tempRoot, '.codex', 'agents');
    fs.mkdirSync(generatedDir, { recursive: true });
    fs.writeFileSync(
      path.join(generatedDir, 'pro-agent.md'),
      'Load workspace/product and sinkra_feature',
    );

    expect(isFrameworkSourceProject(tempRoot)).toBe(false);
    await expect(runPortDenylist({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'INFO',
      fixCommand: null,
    });
    await expect(runGitHooks({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'INFO',
      fixCommand: null,
    });
  });

  test('still scans the AIOX Core source repository', async () => {
    fs.writeFileSync(
      path.join(tempRoot, 'package.json'),
      JSON.stringify({ name: '@aiox-squads/core' }),
    );
    fs.mkdirSync(path.join(tempRoot, 'packages', 'installer'), { recursive: true });
    const generatedDir = path.join(tempRoot, '.codex', 'agents');
    fs.mkdirSync(generatedDir, { recursive: true });
    fs.writeFileSync(
      path.join(generatedDir, 'bad-agent.md'),
      'Load workspace/product',
    );

    expect(isFrameworkSourceProject(tempRoot)).toBe(true);
    await expect(runPortDenylist({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'FAIL',
    });
    await expect(runGitHooks({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'WARN',
    });
  });
});
