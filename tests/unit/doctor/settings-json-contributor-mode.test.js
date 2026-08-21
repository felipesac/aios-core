'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  run,
  isFrameworkProtectionDisabled,
} = require('../../../.aiox-core/core/doctor/checks/settings-json');

describe('settings-json contributor mode', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'aiox-settings-mode-'));
    fs.mkdirSync(path.join(tempRoot, '.claude'), { recursive: true });
    fs.mkdirSync(path.join(tempRoot, '.aiox-core'), { recursive: true });
    fs.writeFileSync(path.join(tempRoot, '.claude', 'settings.json'), '{}');
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  test('reports INFO when framework protection is deliberately disabled', async () => {
    fs.writeFileSync(
      path.join(tempRoot, '.aiox-core', 'core-config.yaml'),
      'boundary:\n  frameworkProtection: false # contributor mode\n  protected:\n    - .aiox-core/core/**\n',
    );

    expect(isFrameworkProtectionDisabled({ projectRoot: tempRoot })).toBe(true);
    await expect(run({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'INFO',
      fixCommand: null,
    });
  });

  test('keeps warning when protection is enabled but deny rules are absent', async () => {
    fs.writeFileSync(
      path.join(tempRoot, '.aiox-core', 'core-config.yaml'),
      'boundary:\n  frameworkProtection: true\n  protected:\n    - .aiox-core/core/**\n',
    );

    expect(isFrameworkProtectionDisabled({ projectRoot: tempRoot })).toBe(false);
    await expect(run({ projectRoot: tempRoot })).resolves.toMatchObject({
      status: 'WARN',
    });
  });
});
