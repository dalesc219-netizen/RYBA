import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDikuPjdtkid_ALz8JdGICu2TBGQAWgG2w',
  authDomain: 'ryba-8f78c.firebaseapp.com',
  projectId: 'ryba-8f78c',
  storageBucket: 'ryba-8f78c.firebasestorage.app',
  messagingSenderId: '299199793742',
  appId: '1:299199793742:web:f08e9f3652c4867138d11f',
  measurementId: 'G-H7NE3VNT7P',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
