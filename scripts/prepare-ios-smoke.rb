# Run after Expo prebuild + pod install; modifies generated ios/ only.
require 'xcodeproj'
project = Xcodeproj::Project.open('ios/evade.xcodeproj')
app = project.targets.find { |target| target.name == 'evade' }
test = project.targets.find { |target| target.name == 'EvadeSmoke' } || project.new_target(:ui_test_bundle, 'EvadeSmoke', :ios, '15.1')
test.add_dependency(app) unless test.dependencies.any? { |dependency| dependency.target == app }
group = project.main_group.find_subpath('EvadeSmoke', true)
['Smoke.swift', 'Evade.storekit'].each do |name|
  ref = group.files.find { |file| file.path == "../tests/ios/#{name}" } || group.new_file("../tests/ios/#{name}")
  phase = name.end_with?('.swift') ? test.source_build_phase : test.resources_build_phase
  phase.add_file_reference(ref) unless phase.files_references.include?(ref)
end
test.build_configurations.each do |config|
  config.build_settings.merge!('PRODUCT_NAME' => '$(TARGET_NAME)', 'EXECUTABLE_NAME' => '$(PRODUCT_NAME)', 'PRODUCT_BUNDLE_IDENTIFIER' => 'com.liorpolak.evade.smoke', 'GENERATE_INFOPLIST_FILE' => 'YES', 'SWIFT_VERSION' => '5.0', 'TEST_TARGET_NAME' => 'evade', 'DEVELOPMENT_TEAM' => 'KQU2J94F2F', 'CODE_SIGN_STYLE' => 'Automatic', 'TARGETED_DEVICE_FAMILY' => '1,2')
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(app)
scheme.add_build_target(test)
scheme.add_test_target(test)
scheme.test_action.build_configuration = 'Release'
scheme.launch_action.build_configuration = 'Release'
scheme.set_launch_target(app)
scheme.save_as('ios/evade.xcodeproj', 'EvadeSmoke', true)
