package expo.modules.wodclock

import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WodClockModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("WodClock")

    Function("now") {
      SystemClock.elapsedRealtime().toDouble()
    }
  }
}
