'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { run } = require('../../../.aiox-core/core/doctor/checks/hooks-claude-count');

describe('hooks-claude-count settings surfaces', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'aiox-hook-settings-'));
    const hooksDir = path.join(tempRoot, '.claude', 'hooks');
    fs.mkdirSync(hooksDir, { recursive: true });
    fs.writeFileSync(path.join(hooksDir, 'first.cjs'), 'module.exports = {};');
    fs.writeFileSync(path.join(hooksDir, 'second.cjs'), 'module.exports = {};');
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  test('accepts hook registration in shared settings.json', async () => {
    fs.writeFileSync(
      path.join(tempRoot, '.claude', 'settings.json'),
      JSON.stringify({
        hooks: {
          UserPromptSubmit: [{
            hooks: [{ type: 'command', command: 'node .claude/hooks/first.cjs' }],
          }],
        },
      }),
    );

    await expect(run({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'PASS',
    });
  });

  test('warns when hook files are not registered in either settings file', async () => {
    await expect(run({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'WARN',
    });
  });
});
