const fs = require('node:fs/promises');
const path = require('node:path');
const { withDangerousMod, withInfoPlist } = require('expo/config-plugins');

const method = `  private func excludeAfterwordDocumentsFromBackup() {
    let fileManager = FileManager.default
    guard var documents = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
    var values = URLResourceValues()
    values.isExcludedFromBackup = true
    do {
      try documents.setResourceValues(values)
      if try documents.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup != true {
        NSLog("Afterword warning: local meeting data backup exclusion could not be confirmed.")
      }
    } catch {
      NSLog("Afterword warning: local meeting data backup exclusion failed: %@", error.localizedDescription)
    }
  }

`;

/** Keep device-local meeting records and the SQLite library out of iCloud device backups. */
module.exports = function withLocalDataBackupPolicy(config) {
  config = withInfoPlist(config, mod => {
    mod.modResults.UIFileSharingEnabled = false;
    mod.modResults.LSSupportsOpeningDocumentsInPlace = false;
    return mod;
  });
  return withDangerousMod(config, ['ios', async (mod) => {
    const file = path.join(mod.modRequest.platformProjectRoot, 'Afterword/AppDelegate.swift');
    let source = await fs.readFile(file, 'utf8');
    const insertion = '  public override func application(\n';
    if (!source.includes('private func excludeAfterwordDocumentsFromBackup()')) {
      if (!source.includes(insertion)) throw new Error('withLocalDataBackupPolicy: AppDelegate launch method changed');
      source = source.replace(insertion, method + insertion);
    }
    const launchBody = '  ) -> Bool {\n    let delegate = ReactNativeDelegate()';
    if (!source.includes('    excludeAfterwordDocumentsFromBackup()')) {
      if (!source.includes(launchBody)) throw new Error('withLocalDataBackupPolicy: AppDelegate launch body changed');
      source = source.replace(launchBody, '  ) -> Bool {\n    excludeAfterwordDocumentsFromBackup()\n    let delegate = ReactNativeDelegate()');
    }
    await fs.writeFile(file, source);
    return mod;
  }]);
};
