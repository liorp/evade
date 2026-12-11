const { withDangerousMod, withMainApplication, withXcodeProject } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
module.exports = (config) => {
  config = withMainApplication(config, (next) => {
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
    const file = 'evade/EvadeInput.m';
    fs.copyFileSync(
      path.join(__dirname, 'native/EvadeInput.m'),
      path.join(next.modRequest.platformProjectRoot, file),
    );
    if (!next.modResults.hasFile(file)) {
      next.modResults.addSourceFile(
        file,
        { target: next.modResults.getFirstTarget().uuid },
        next.modResults.findPBXGroupKey({ name: 'evade' }),
      );
    }
    return next;
  });
};
