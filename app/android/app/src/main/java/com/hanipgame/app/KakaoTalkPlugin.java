package com.hanipgame.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.URISyntaxException;

/** 카카오 로그인 화면의 "카카오톡으로 로그인"을 누르면 카카오톡을 연다. 다른 앱은 열지 않는다. */
@CapacitorPlugin(name = "KakaoTalk")
public class KakaoTalkPlugin extends Plugin {

    private static final String TALK = "com.kakao.talk";

    @Override
    public Boolean shouldOverrideLoad(Uri url) {
        // 카카오 화면은 바탕색이 없어서 앱의 하늘색이 비친다
        if (url.getHost() != null && url.getHost().endsWith(".kakao.com")) getBridge().getWebView().setBackgroundColor(Color.WHITE);
        if (!"intent".equals(url.getScheme())) return null;
        try {
            Intent in = Intent.parseUri(url.toString(), Intent.URI_INTENT_SCHEME);
            in.addCategory(Intent.CATEGORY_BROWSABLE);
            in.setComponent(null);
            in.setSelector(null);
            in.setPackage(TALK);
            getActivity().startActivity(in);
        } catch (ActivityNotFoundException e) {
            try {
                getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + TALK)));
            } catch (ActivityNotFoundException none) {
                // 카카오톡도 플레이스토어도 없으면 카카오계정으로 로그인하면 된다
            }
        } catch (URISyntaxException e) {
            // 잘못된 주소는 열지 않는다
        }
        return true;
    }
}
