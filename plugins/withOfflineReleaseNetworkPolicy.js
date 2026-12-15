const fs = require('node:fs/promises');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
</manifest>
`;

/** Keep developer builds able to reach Metro, but remove INTERNET from Release APKs. */
module.exports = function withOfflineReleaseNetworkPolicy(config) {
  return withDangerousMod(config, ['android', async mod => {
    const file = path.join(mod.modRequest.platformProjectRoot, 'app/src/release/AndroidManifest.xml');
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, manifest);
    return mod;
  }]);
};
