import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, setPersistence, browserLocalPersistence, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, doc, collection, getDoc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const gate=document.getElementById("auth-gate");
const loginButton=document.getElementById("google-login");
const authMessage=document.getElementById("auth-message");
const syncLabel=document.getElementById("sync-label");
const validConfig=firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("ここに") && firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("ここに");

if(!validConfig){
  authMessage.textContent="firebase-config.js にFirebaseのWebアプリ設定を入力してください。";
  loginButton.disabled=true;
  loginButton.textContent="Firebase設定待ち";
} else {
  const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
  const provider=new GoogleAuthProvider();
  const household="shared";
  let applyingRemote=false, lastRemote="", firstSnapshot=true;
  const expensesRef=collection(db,"households",household,"expenses");
  const settingsRef=doc(db,"households",household,"config","settings");
  const originalSetItem=localStorage.setItem.bind(localStorage);
  localStorage.setItem=function(key,value){
    originalSetItem(key,value);
    if(!applyingRemote && auth.currentUser && (key==="futari-expenses"||key==="futari-settings")){
      const payload=key==="futari-expenses"?{expenses:JSON.parse(value)}:{settings:JSON.parse(value)};
      setDoc(settingsRef,payload,{merge:true}).catch(err=>console.error("Firestore sync error",err));
    }
  };
  loginButton.addEventListener("click",async()=>{
    try{loginButton.disabled=true;await signInWithPopup(auth,provider);}
    catch(e){authMessage.textContent="ログインできませんでした: "+e.message;loginButton.disabled=false;}
  });
  onAuthStateChanged(auth,async user=>{
    if(!user){gate.classList.remove("hidden");syncLabel.textContent="ログインしてください";return;}
    try{
      const configSnap=await getDoc(settingsRef);
      if(!configSnap.exists()){
        await setDoc(settingsRef,{
          settings:JSON.parse(localStorage.getItem("futari-settings")||"null")||{name1:"夫",name2:"妻",ratio:60,masters:["イオン","Amazon"],categories:["食費","日用品","水道光熱費","住居費","通信費","交通費","医療費","娯楽費","衣服・美容","その他"]},
          expenses:JSON.parse(localStorage.getItem("futari-expenses")||"[]")
        });
      }else{
        const d=configSnap.data();applyingRemote=true;
        if(d.settings)originalSetItem("futari-settings",JSON.stringify(d.settings));
        if(d.expenses)originalSetItem("futari-expenses",JSON.stringify(d.expenses));
        applyingRemote=false;
      }
      gate.classList.add("hidden");syncLabel.textContent="Firebase共有中";
      onSnapshot(settingsRef,snap=>{
        if(!snap.exists())return;const d=snap.data();
        const next=JSON.stringify({settings:d.settings||null,expenses:d.expenses||[]});
        if(firstSnapshot){
          firstSnapshot=false;lastRemote=next;
          const local=JSON.stringify({settings:JSON.parse(localStorage.getItem("futari-settings")||"null"),expenses:JSON.parse(localStorage.getItem("futari-expenses")||"[]")});
          if(local!==next){
            applyingRemote=true;
            if(d.settings)originalSetItem("futari-settings",JSON.stringify(d.settings));
            if(d.expenses)originalSetItem("futari-expenses",JSON.stringify(d.expenses));
            applyingRemote=false;
            if(window.__futariReady)location.reload();
          }
          return;
        }
        if(next===lastRemote)return;lastRemote=next;
        applyingRemote=true;
        if(d.settings)originalSetItem("futari-settings",JSON.stringify(d.settings));
        if(d.expenses)originalSetItem("futari-expenses",JSON.stringify(d.expenses));
        applyingRemote=false;
        // Refresh the in-memory app state when another device changes the shared document.
        if(window.__futariReady)location.reload();
      });
    }catch(e){
      applyingRemote=false;gate.classList.remove("hidden");authMessage.textContent="共有データにアクセスできません。Firestoreルールと許可メールを確認してください。";
      console.error(e);
    }
  });
}
