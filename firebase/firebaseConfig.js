import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; 
import { getFirestore } from 'firebase/firestore';

// Configuración de Firebase de tu app web
const firebaseConfig = { 
  apiKey: "AIzaSyD6yg6fk3mXt61yx9KH9FPnwCBpYkBXH8c", 
  authDomain: "jikanapi-98c41.firebaseapp.com", 
  projectId: "jikanapi-98c41", 
  storageBucket: "jikanapi-98c41.firebasestorage.app", 
  messagingSenderId: "997666712013", 
  appId: "1:997666712013:web:49079e0b56c6ba16b7bc84" 
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig); 
const auth = getAuth(app); 
const db = getFirestore(app); 

export { auth, db };