Pod::Spec.new do |s|
  s.name           = 'WodClock'
  s.version        = '1.0.0'
  s.summary        = 'Monotonic clock for WOD Timer'
  s.description    = 'Elapsed time including device sleep'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4',
    :tvos => '16.4'
  }
  s.source         = { :git => 'https://github.com/WOD-Applications/wod-apps.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
