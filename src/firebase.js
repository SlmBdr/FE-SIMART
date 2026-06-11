import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDd2rmvFE9aqDT3Xkr-86yGmCp91ctAtC0",
  authDomain: "test-login-f0a92.firebaseapp.com",
  projectId: "test-login-f0a92",
  storageBucket: "test-login-f0a92.appspot.com",
  messagingSenderId: "810362863082",
  appId: "1:810362863082:web:4e0cbbeb694e6be8eac693",
  measurementId: "G-F0Z2B3D633"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);
