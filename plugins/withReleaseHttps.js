const { withAndroidManifest, withAppBuildGradle } = require('expo/config-plugins');

function withReleaseHttps(config) {
  config = withAndroidManifest(config, mod => {
    const application = mod.modResults.manifest.application?.[0];
    if (!application) throw new Error('Android manifest has no application element.');
    application.$['android:usesCleartextTraffic'] = '${usesCleartextTraffic}';
    return mod;
  });

  return withAppBuildGradle(config, mod => {
    let contents = mod.modResults.contents;
    const buildTypesStart = contents.indexOf('    buildTypes {\n');
    if (buildTypesStart < 0) throw new Error('Could not find the Android build types block.');
    for (const [buildType, value] of [['debug', 'true'], ['release', 'false']]) {
      const marker = `        ${buildType} {\n`;
      const line = `            manifestPlaceholders["usesCleartextTraffic"] = "${value}"\n`;
      if (contents.includes(line)) continue;
      const blockStart = contents.indexOf(marker, buildTypesStart);
      if (blockStart < 0) {
        throw new Error(`Could not find the expected Android ${buildType} build type.`);
      }
      const insertAt = blockStart + marker.length;
      contents = contents.slice(0, insertAt) + line + contents.slice(insertAt);
    }
    mod.modResults.contents = contents;
    return mod;
  });
}

module.exports = withReleaseHttps;
