import { initializeApp } from "firebase/app";
import { getAuth, ActionCodeSettings, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signOut, onAuthStateChanged } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// ActionCodeSettings for Magic Link
export const getActionCodeSettings = (): ActionCodeSettings => ({
  url: window.location.origin + "/verify-email", // The route where users verify the link
  handleCodeInApp: true,
});

export {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
  onAuthStateChanged
};
