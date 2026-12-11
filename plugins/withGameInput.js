const {
  withDangerousMod,
  withMainApplication,
  withAppDelegate,
  withXcodeProject,
} = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
module.exports = (config) => {
  config = withAppDelegate(config, (next) => {
    if (!next.modResults.contents.includes('RCTSetDispatchW3CPointerEvents(true)'))
      next.modResults.contents = next.modResults.contents.replace(
        '    let delegate = ReactNativeDelegate()',
        '    RCTSetDispatchW3CPointerEvents(true)\n    let delegate = ReactNativeDelegate()',
      );
    return next;
  });
  config = withMainApplication(config, (next) => {
    if (!next.modResults.contents.includes('ReactFeatureFlags.dispatchPointerEvents = true'))
      next.modResults.contents = next.modResults.contents.replace(
        'super.onCreate()',
        'super.onCreate()\n    com.facebook.react.config.ReactFeatureFlags.dispatchPointerEvents = true',
      );
    const marker = 'PackageList(this).packages.apply {';
    if (!next.modResults.contents.includes('add(EvadeInputPackage())'))
      next.modResults.contents = next.modResults.contents.replace(
        marker,
        `${marker}\n              add(EvadeInputPackage())`,
      );
    return next;
  });
  config = withDangerousMod(config, [
    'android',
    (next) => {
      fs.copyFileSync(
        path.join(__dirname, 'native/EvadeInputPackage.kt'),
        path.join(
          next.modRequest.platformProjectRoot,
          'app/src/main/java/com/liorpolak/evade/EvadeInputPackage.kt',
        ),
      );
      return next;
    },
  ]);
  return withXcodeProject(config, (next) => {
    for (const name of [
      'EvadeInput.m',
      'EvadePurchaseAnalytics.m',
      'EvadePurchaseAnalytics.swift',
    ]) {
      addNativeSource(next, name);
    }
    return next;
  });
};

function addNativeSource(next, name) {
  const file = `${next.modRequest.projectName}/${name}`;
  fs.copyFileSync(
    path.join(__dirname, 'native', name),
    path.join(next.modRequest.platformProjectRoot, file),
  );
  if (!next.modResults.hasFile(file)) {
    next.modResults.addSourceFile(
      file,
      { target: next.modResults.getFirstTarget().uuid },
      next.modResults.findPBXGroupKey({ name: 'evade' }),
    );
  }
}
