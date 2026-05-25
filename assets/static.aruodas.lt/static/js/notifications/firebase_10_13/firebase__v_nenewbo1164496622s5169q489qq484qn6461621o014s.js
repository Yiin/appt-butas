import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging.js";

const firebaseConfig = {
    apiKey: "AIzaSyBEmZuI1Kcn34JYO0MbN-mFtvpAXFVwkAI",
    authDomain: "aruodas-lt.firebaseapp.com",
    projectId: "aruodas-lt",
    messagingSenderId: "391898383253",
    appId: "1:391898383253:android:744fe5fb4b54d9db",
};

// Initialize Firebase in the main thread
var app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging in the main thread
const messaging = getMessaging(app);
var fbToken = '';
var firebaseJsVersion = Date.now().toString();

// Register the service worker (no "type: 'module'" here)
navigator.serviceWorker
    .register('/static/js/notifications/firebase_10_13/worker.js?v=' + firebaseJsVersion)
    .then((registration) => {
        // Registration successful
    })
    .catch((err) => {
        console.error('Service Worker registration failed:', err);
    });

// Handle foreground messages
onMessage(messaging, (payload) => {
    navigator.serviceWorker
        .getRegistration('/static/js/notifications/firebase_10_13/worker.js?v=' + firebaseJsVersion)
        .then(function(registration) {
            if (registration) {
                // Include data in payload.data for showNotification
                payload.data.data = payload.data;
                registration.showNotification(payload.data.title, payload.data);
            }
        })
        .catch(function(error) {
            console.warn('ServiceWorker registration failed', error);
        });
});

// Request permission and retrieve token
function requestPermissionAndGetToken(callback) {
    Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
            console.warn("Notification permission granted.");
            navigator.serviceWorker
                .getRegistration('/static/js/notifications/firebase_10_13/worker.js?v=' + firebaseJsVersion)
                .then((registration) => {
                    if (registration) {
                        return getToken(messaging, { serviceWorkerRegistration: registration });
                    } else {
                        console.warn('No service worker registration available.');
                    }
                })
                .then((currentToken) => {
                    if (currentToken) {
                        fbToken = currentToken;
                        if (typeof callback === 'function') {
                            callback(currentToken);
                        }
                    } else {
                        console.warn("No registration token available.");
                    }
                })
                .catch((err) => {
                    console.error("An error occurred while retrieving token. ", err);
                });
        } else {
            console.warn("Notification permission not granted.");
        }
    });
}

function getFirebaseToken() {
    return fbToken;
}

// Expose Firebase functions and objects on window
window.firebase = {
    requestPermissionAndGetToken,
    getFirebaseToken,
    messaging,
    app
};
