package eg.garden.kids;
import android.webkit.*;
public class Garden extends android.app.Activity {
 private WebView web;
 public void onCreate(android.os.Bundle b) {
  super.onCreate(b);
  web=new WebView(this);
  setContentView(web);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setBlockNetworkLoads(true);
  s.setMediaPlaybackRequiresUserGesture(false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){return true;}
  });
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){
  web.evaluateJavascript("typeof writing!=='undefined' && writing ? (closeWriting(),true) : typeof mode==='number' && mode>=0 ? (home(),true) : false",v->{if(!"true".equals(v))finish();});
 }
 protected void onPause(){web.evaluateJavascript("if(typeof stopSound==='function')stopSound()",null); web.onPause();super.onPause();}
 protected void onResume(){super.onResume();web.onResume();}
}
