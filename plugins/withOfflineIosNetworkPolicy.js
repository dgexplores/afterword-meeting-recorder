const { withInfoPlist } = require('expo/config-plugins');

/** Keep Expo's iOS transport policy strict for the device-only pilot. */
module.exports = function withOfflineIosNetworkPolicy(config) {
  return withInfoPlist(config, mod => {
    const transport = mod.modResults.NSAppTransportSecurity ?? {};
    transport.NSAllowsArbitraryLoads = false;
    delete transport.NSAllowsLocalNetworking;
    if (transport.NSExceptionDomains) {
      delete transport.NSExceptionDomains.localhost;
      if (Object.keys(transport.NSExceptionDomains).length === 0) {
        delete transport.NSExceptionDomains;
      }
    }
    mod.modResults.NSAppTransportSecurity = transport;
    return mod;
  });
};
