import React,{useRef} from 'react';
import {View,StyleSheet,Platform,StatusBar as RNStatusBar} from 'react-native';
import {WebView} from 'react-native-webview';
import {StatusBar} from 'expo-status-bar';
import * as Speech from 'expo-speech';
import {ExpoSpeechRecognitionModule,useSpeechRecognitionEvent} from 'expo-speech-recognition';
import html from './smartqc-html';
export default function App(){
 const ref=useRef(null);
 const inject=(js)=>ref.current&&ref.current.injectJavaScript(js+';true;');
 useSpeechRecognitionEvent('result',(e)=>{const t=e.results&&e.results[0]&&e.results[0].transcript;if(t&&e.isFinal)inject('window.__voiceResult&&window.__voiceResult('+JSON.stringify(t)+')');});
 useSpeechRecognitionEvent('error',(e)=>inject('window.__voiceError&&window.__voiceError('+JSON.stringify(e.message||'الصوت مش شغال')+')'));
 const onMessage=async(ev)=>{try{const m=JSON.parse(ev.nativeEvent.data);
  if(m.type==='mic'){const p=await ExpoSpeechRecognitionModule.requestPermissionsAsync();if(!p.granted){inject('window.__voiceError&&window.__voiceError("محتاج إذن المايك")');return;}ExpoSpeechRecognitionModule.start({lang:m.lang||'ar-EG',interimResults:false});}
  if(m.type==='micStop'){try{ExpoSpeechRecognitionModule.stop();}catch(e){}}
  if(m.type==='stopSpeaking'){Speech.stop();}
  if(m.type==='downloadFile'&&m.content){const FS=require('expo-file-system');const SH=require('expo-sharing');const uri=FS.cacheDirectory+(m.filename||'file.pdf');await FS.writeAsStringAsync(uri,m.content,{encoding:FS.EncodingType.Base64});if(await SH.isAvailableAsync())await SH.shareAsync(uri);}
  if(m.type==='speak'&&m.text){Speech.stop();Speech.speak(m.text,{language:m.lang||'ar-EG'});}
 }catch(e){}};
 return(<View style={styles.c}><StatusBar style="dark"/><WebView ref={ref} originWhitelist={['*']} source={{html,baseUrl:'https://smart-qc.local/'}} javaScriptEnabled domStorageEnabled allowFileAccess mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false} onMessage={onMessage}/></View>);
}
const styles=StyleSheet.create({c:{flex:1,backgroundColor:'#f4f6fb',paddingTop:Platform.OS==='android'?(RNStatusBar.currentHeight||24):0}});
