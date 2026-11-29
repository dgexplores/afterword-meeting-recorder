const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('@expo/config-plugins');

/** Extend expo-audio's foreground service notification with lock-screen controls.
 * Each patch is independently idempotent, so `prebuild --clean` and repeated builds agree.
 */
module.exports = function withAudioRecordingControls(config) {
  return withDangerousMod(config, ['android', async (mod) => {
    const file = path.join(mod.modRequest.projectRoot, 'node_modules/expo-audio/android/src/main/java/expo/modules/audio/service/AudioRecordingService.kt');
    let source = fs.readFileSync(file, 'utf8');
    const replaceOnce = (before, after, label) => {
      if (source.includes(after)) return;
      if (!source.includes(before)) throw new Error(`withAudioRecordingControls: expo-audio ${label} changed`);
      source = source.replace(before, after);
    };

    replaceOnce(
      '      ACTION_STOP_RECORDING -> {\n        stopRecordingAndService()\n      }',
      '      ACTION_PAUSE_RECORDING -> {\n        setActiveRecordersPaused(true)\n      }\n      ACTION_RESUME_RECORDING -> {\n        setActiveRecordersPaused(false)\n      }\n      ACTION_STOP_RECORDING -> {\n        stopRecordingAndService()\n      }',
      'service actions'
    );

    const originalStopIntent = `    val stopIntent = Intent(this, AudioRecordingService::class.java).apply {\n      action = ACTION_STOP_RECORDING\n    }\n    val stopPendingIntent = PendingIntent.getService(\n      this,\n      0,\n      stopIntent,\n      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE\n    )`;
    const appStopIntent = `    val appIntent = packageManager.getLaunchIntentForPackage(packageName)?.apply {\n      action = Intent.ACTION_VIEW\n      data = android.net.Uri.parse("afterword://recording/finish")\n      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)\n    }\n    val stopPendingIntent = appIntent?.let { PendingIntent.getActivity(this, 2, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) }`;
    const pauseAndStopActions = `    val pauseIntent = Intent(this, AudioRecordingService::class.java).apply {\n      action = if (activeRecorders.any { it.get()?.isPaused != true }) ACTION_PAUSE_RECORDING else ACTION_RESUME_RECORDING\n    }\n    val pausePendingIntent = PendingIntent.getService(this, 1, pauseIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)\n    val pauseLabel = if (activeRecorders.any { it.get()?.isPaused != true }) \"Pause\" else \"Resume\"\n    ${appStopIntent}`;
    if (!source.includes('val pauseIntent =')) replaceOnce(originalStopIntent, pauseAndStopActions, 'notification intents');
    else replaceOnce(originalStopIntent, appStopIntent, 'stop action');

    source = source.replace('.setVisibility(NotificationCompat.VISIBILITY_SECRET) // Hide from lock screen on secure devices', '.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)');
    source = source.replace('it.get()?.isRecording == true', 'it.get()?.isPaused != true');
    source = source.replace('.setContentTitle(\"Recording audio\")', '.setContentTitle(if (activeRecorders.any { it.get()?.isPaused != true }) \"Recording audio\" else \"Recording paused\")');
    source = source.replace('.addAction(android.R.drawable.ic_delete, "Stop", stopPendingIntent)', '.addAction(android.R.drawable.ic_delete, "Stop & save", stopPendingIntent)');
    const legacyAction = `      .addAction(\n        android.R.drawable.ic_delete,\n        "Stop",\n        stopPendingIntent\n      )`;
    if (source.includes(legacyAction)) source = source.replace(legacyAction, '      .addAction(android.R.drawable.ic_media_pause, pauseLabel, pausePendingIntent)\n      .addAction(android.R.drawable.ic_delete, "Stop & save", stopPendingIntent)');

    const methods = `  private fun setActiveRecordersPaused(paused: Boolean) {\n    synchronized(recorderLock) {\n      activeRecorders.mapNotNull { it.get() }.forEach { recorder ->\n        try {\n          if (paused && recorder.isRecording) recorder.pauseRecording()\n          else if (!paused && recorder.isPaused) recorder.record()\n        } catch (error: Exception) {\n          Log.w(TAG, "Could not update recording state from notification", error)\n        }\n      }\n      if (activeRecorders.isNotEmpty()) startForegroundWithNotification()\n    }\n  }\n\n`;
    if (!source.includes('private fun setActiveRecordersPaused')) {
      replaceOnce('  override fun onBind(intent: Intent?): IBinder {', methods + '  override fun onBind(intent: Intent?): IBinder {', 'service method insertion point');
    }
    if (!source.includes('private const val ACTION_PAUSE_RECORDING')) {
      replaceOnce(
        '    internal const val ACTION_STOP_RECORDING = "expo.modules.audio.action.STOP_RECORDING"',
        '    internal const val ACTION_STOP_RECORDING = "expo.modules.audio.action.STOP_RECORDING"\n    private const val ACTION_PAUSE_RECORDING = "expo.modules.audio.action.PAUSE_RECORDING"\n    private const val ACTION_RESUME_RECORDING = "expo.modules.audio.action.RESUME_RECORDING"',
        'notification action constants'
      );
    }
    source = source.replace(
      '      activeRecorders.forEach { weakRef ->\n        weakRef.get()?.stopRecording()\n      }',
      '      activeRecorders.mapNotNull { it.get() }.forEach { recorder ->\n        recorder.stopRecording()\n      }'
    );
    for (const marker of ['ACTION_PAUSE_RECORDING', 'Stop & save', 'VISIBILITY_PUBLIC', 'setActiveRecordersPaused']) {
      if (!source.includes(marker)) throw new Error(`withAudioRecordingControls: failed to apply ${marker}`);
    }
    fs.writeFileSync(file, source);
    return mod;
  }]);
};
