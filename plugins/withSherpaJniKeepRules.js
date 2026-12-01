const fs = require('node:fs/promises');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const marker = '# Afterword: Sherpa ONNX reads these Kotlin fields from native JNI.';
const rules = `${marker}\n-keep class com.k2fsa.sherpa.onnx.** { *; }\n`;

/** Keep JNI-addressed Sherpa classes and fields stable in minified Release builds. */
module.exports = function withSherpaJniKeepRules(config) {
  return withDangerousMod(config, ['android', async (mod) => {
    const file = path.join(mod.modRequest.projectRoot, 'android/app/proguard-rules.pro');
    let contents = await fs.readFile(file, 'utf8');
    if (!contents.includes(marker)) {
      contents = `${contents.trimEnd()}\n\n${rules}`;
      await fs.writeFile(file, contents);
    }
    return mod;
  }]);
};
