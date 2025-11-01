package com.malisetu.app;

import com.getcapacitor.BridgeActivity;
import android.os.Build;
import android.view.WindowManager;
import android.view.View;

public class MainActivity extends BridgeActivity {
  @Override
  public void onStart() {
    super.onStart();
    enableEdgeToEdge();
  }

  private void enableEdgeToEdge() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      // For Android 9.0+ with notch support
      getWindow().getAttributes().layoutInDisplayCutoutMode =
        WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    }

    // Make content appear under the status bar
    getWindow().getDecorView().setSystemUiVisibility(
      View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
        View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
        View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
    );
  }
}
