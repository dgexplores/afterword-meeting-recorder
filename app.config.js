// Organization builds use a separate OS sandbox from unrestricted demo builds.
module.exports = ({ config }) => {
  if (process.env.AFTERWORD_BUILD_AUDIENCE !== 'organization') return config;
  return {
    ...config,
    ios: { ...config.ios, bundleIdentifier: 'com.afterword.meetings.institute',
      infoPlist: { ...config.ios?.infoPlist, CFBundleDisplayName: 'Afterword Institute' } },
    android: { ...config.android, package: 'com.afterword.meetings.institute' },
  };
};
