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
    const signingVars = `def afterwordKeystorePath = System.getenv("AFTERWORD_KEYSTORE_PATH")
def afterwordKeystorePassword = System.getenv("AFTERWORD_KEYSTORE_PASSWORD")
def afterwordKeyAlias = System.getenv("AFTERWORD_KEY_ALIAS")
def afterwordKeyPassword = System.getenv("AFTERWORD_KEY_PASSWORD")
def afterwordSigningValues = [afterwordKeystorePath, afterwordKeystorePassword, afterwordKeyAlias, afterwordKeyPassword]
def afterwordSigningConfigured = afterwordSigningValues.every { it != null && !it.isEmpty() }
def allowDebugSignedRelease = System.getenv("AFTERWORD_ALLOW_DEBUG_SIGNED_RELEASE") == "true"
if (afterwordSigningValues.any { it != null && !it.isEmpty() } && !afterwordSigningConfigured) {
    throw new GradleException("Set all four AFTERWORD signing environment variables to sign a Release APK.")
}
gradle.taskGraph.whenReady { taskGraph ->
    def appReleaseTasks = taskGraph.allTasks.any { it.project == project && it.name.toLowerCase().contains("release") }
    if (appReleaseTasks && !afterwordSigningConfigured && !allowDebugSignedRelease) {
        throw new GradleException("Release builds require the established Afterword signing keystore. Set AFTERWORD_ALLOW_DEBUG_SIGNED_RELEASE=true only for non-distributable verification builds.")
    }
}

`;
    const androidMarker = 'android {\n';
    if (!contents.includes('def afterwordKeystorePath = System.getenv("AFTERWORD_KEYSTORE_PATH")')) {
      if (!contents.includes(androidMarker)) throw new Error('Could not find the Android configuration block.');
      contents = contents.replace(androidMarker, signingVars + androidMarker);
    }

    const signingStart = contents.indexOf('    signingConfigs {\n');
    const signingBuildTypesStart = contents.indexOf('    buildTypes {\n', signingStart);
    if (signingStart < 0 || signingBuildTypesStart < 0) throw new Error('Could not find Android signing configuration.');
    const signingReleaseBlock = `        release {
            if (afterwordSigningConfigured) {
                storeFile file(afterwordKeystorePath)
                storePassword afterwordKeystorePassword
                keyAlias afterwordKeyAlias
                keyPassword afterwordKeyPassword
            }
        }
`;
    const signingSection = contents.slice(signingStart, signingBuildTypesStart);
    if (!signingSection.includes('release {')) {
      const sectionEnd = signingBuildTypesStart - '    }\n'.length;
      contents = contents.slice(0, sectionEnd) + signingReleaseBlock + contents.slice(sectionEnd);
    }

    const finalBuildTypesStart = contents.indexOf('    buildTypes {\n');
    const releaseBuildStart = contents.indexOf('        release {\n', finalBuildTypesStart);
    if (finalBuildTypesStart < 0 || releaseBuildStart < 0) throw new Error('Could not find the Android Release build type.');
    const debugSigning = '            signingConfig signingConfigs.debug\n';
    const afterReleaseBuildStart = contents.slice(releaseBuildStart);
    if (!afterReleaseBuildStart.includes('if (afterwordSigningConfigured) {')) {
      if (!afterReleaseBuildStart.includes(debugSigning)) throw new Error('Could not find the Android Release signing setting.');
      contents = contents.slice(0, releaseBuildStart) + afterReleaseBuildStart.replace(
        debugSigning,
        '            if (afterwordSigningConfigured) {\n                signingConfig signingConfigs.release\n            } else {\n                signingConfig signingConfigs.debug\n            }\n',
      );
    }

    const httpsBuildTypesStart = contents.indexOf('    buildTypes {\n');
    if (httpsBuildTypesStart < 0) throw new Error('Could not find the Android build types block.');
    for (const [buildType, value] of [['debug', 'true'], ['release', 'false']]) {
      const marker = `        ${buildType} {\n`;
      const line = `            manifestPlaceholders["usesCleartextTraffic"] = "${value}"\n`;
      if (contents.includes(line)) continue;
      const blockStart = contents.indexOf(marker, httpsBuildTypesStart);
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
