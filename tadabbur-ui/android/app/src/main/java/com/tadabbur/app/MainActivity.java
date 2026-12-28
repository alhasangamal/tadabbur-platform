package com.tadabbur.app;

import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Keeps the icon on screen until the page has drawn itself, 8 seconds at most
        long opened = SystemClock.elapsedRealtime();
        TadabburAppPlugin.pageReady = false;
        SplashScreen.installSplashScreen(this).setKeepOnScreenCondition(
            () -> !TadabburAppPlugin.pageReady && SystemClock.elapsedRealtime() - opened < 8000
        );
        registerPlugin(TadabburAppPlugin.class);
        super.onCreate(savedInstanceState);

        // Back closes the open dialog or returns to the previous page, then leaves the
        // app in the background so a recitation is not cut off
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    WebView webView = getBridge().getWebView();
                    if (webView.canGoBack()) {
                        webView.goBack();
                    } else {
                        moveTaskToBack(true);
                    }
                }
            }
        );
    }
}
