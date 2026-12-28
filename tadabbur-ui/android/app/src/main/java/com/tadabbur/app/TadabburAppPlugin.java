package com.tadabbur.app;

import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.Window;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** What the pages need from the phone; called from src/native.js. */
@CapacitorPlugin(name = "TadabburApp")
public class TadabburAppPlugin extends Plugin {

    /** True once the page has started and set its colours. */
    static volatile boolean pageReady = false;

    @PluginMethod
    public void setTheme(PluginCall call) {
        boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        // A dark screen over a light page, such as the opening one
        boolean lightIcons = dark || Boolean.TRUE.equals(call.getBoolean("darkBars", false));
        int color = Color.parseColor(lightIcons ? "#111827" : "#ffffff");
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            // From Android 15 the bars are transparent and show the view behind the page
            ((View) getBridge().getWebView().getParent()).setBackgroundColor(color);
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                window.setStatusBarColor(color);
                // Dark navigation icons only exist from Android 8
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) window.setNavigationBarColor(color);
            }
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
            bars.setAppearanceLightStatusBars(!lightIcons);
            bars.setAppearanceLightNavigationBars(!lightIcons);
            pageReady = true;
            call.resolve();
        });
    }

    @PluginMethod
    public void haptic(PluginCall call) {
        String type = call.getString("type", "tap");
        boolean answers = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R;
        int effect = HapticFeedbackConstants.VIRTUAL_KEY;
        if ("success".equals(type)) {
            effect = answers ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.LONG_PRESS;
        } else if ("warning".equals(type)) {
            effect = answers ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
        }
        int constant = effect;
        getActivity().runOnUiThread(() -> {
            getBridge().getWebView().performHapticFeedback(constant);
            call.resolve();
        });
    }

    @PluginMethod
    public void shareImage(PluginCall call) {
        String image = call.getString("image");
        if (image == null) {
            call.reject("No image");
            return;
        }
        File file = new File(getContext().getCacheDir(), "tadabbur.png");
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(Base64.decode(image, Base64.DEFAULT));
        } catch (IOException | IllegalArgumentException e) {
            call.reject("Could not prepare the image", e);
            return;
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
        Intent send = new Intent(Intent.ACTION_SEND)
            .setType("image/png")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .putExtra(Intent.EXTRA_TEXT, call.getString("text", ""))
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        send.setClipData(ClipData.newRawUri(null, uri));
        getActivity().startActivity(Intent.createChooser(send, null));
        call.resolve();
    }
}
