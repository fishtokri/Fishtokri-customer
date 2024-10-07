importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");
firebase.initializeApp({
    apiKey: "AIzaSyDEeDzVSDOiuilpcJA9-r1lVWd_erGnkAM",
    authDomain: "newfishtokri.firebaseapp.com",
    projectId: "newfishtokri",
    storageBucket: "newfishtokri.appspot.com",
    messagingSenderId: "598038516836",
    appId: "1:598038516836:web:76ef416fab2f7e30753b71",
    measurementId: "G-28175QCG4D"
});
const messaging = firebase.messaging();