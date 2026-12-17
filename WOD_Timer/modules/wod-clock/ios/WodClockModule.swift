import Darwin
import ExpoModulesCore

public class WodClockModule: Module {
  private static let nanosecondsPerTick: Double = {
    var info = mach_timebase_info_data_t()
    mach_timebase_info(&info)
    return Double(info.numer) / Double(info.denom)
  }()

  public func definition() -> ModuleDefinition {
    Name("WodClock")

    Function("now") { () -> Double in
      Double(mach_continuous_time()) * Self.nanosecondsPerTick / 1_000_000
    }
  }
}
