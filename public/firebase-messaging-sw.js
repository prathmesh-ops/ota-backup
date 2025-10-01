importScripts(
  "https://www.gstatic.com/firebasejs/9.8.3/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.8.3/firebase-messaging-compat.js"
);

// self.addEventListener('notificationclick', function (event) {
//   console.debug('SW notification click event', event)
//   //change const url = 'https://us06web.zoom.us/s/86790121152?zak=eyJ0eXAiOiJKV1QiLCJzdiI6IjAwMDAwMSIsInptX3NrbSI6InptX28ybSIsImFsZyI6IkhTMjU2In0.eyJhdWQiOiJjbGllbnRzbSIsInVpZCI6IkJpZzA3UFJKVG5pcmZHek9iR3d0dlEiLCJpc3MiOiJ3ZWIiLCJzayI6IjAiLCJzdHkiOjk5LCJ3Y2QiOiJ1czA2IiwiY2x0IjowLCJtbnVtIjoiODY3OTAxMjExNTIiLCJleHAiOjE2OTY0MDM0NjMsImlhdCI6MTY4ODYyNzQ2MywiYWlkIjoiSTkzOTBvNnBSQ3FIeFU2cEpTOUFsUSIsImNpZCI6IiJ9.dkybxUqFiPV8F3ZbF9M5-G5ZwC0wvEk9_syebI3DtUk'

//   event.waitUntil(
//     clients.matchAll({type: 'window'}).then( windowClients => {
//         // Check if there is already a window/tab open with the target URL
//         for (var i = 0; i < windowClients.length; i++) {
//             var client = windowClients[i];
//             // If so, just focus it.
//             if (client.url === url && 'focus' in client) {
//                 return client.focus();
//             }
//         }
//         // If not, then open the target URL in a new window/tab.
//         if (clients.openWindow) {
//            // return clients.openWindow(url);change
//         }
//     })
// );
// })

//for cliking borowser notification

self.addEventListener("notificationclick", function (event) {
  const channelId = event.notification?.data?.FCM_MSG?.data?.channel_id;
  const fallbackUrl = "/";
  const targetUrl = channelId ? `/channel/${channelId}` : fallbackUrl;

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (let client of windowClients) {
          if (client.url.includes(targetUrl) && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});

// Import the functions you need from the SDKs you needimport { initializeApp } from "firebase/app";// TODO: Add SDKs for Firebase products that you want to use// https://firebase.google.com/docs/web/setup#available-libraries // Your web app's Firebase configurationconst firebaseConfig = {  apiKey: "AIzaSyA2BVXBT6eKXYM8eRrqW3UXhKWvKnMmE4w",  authDomain: "on-track-agent.firebaseapp.com",  projectId: "on-track-agent",  storageBucket: "on-track-agent.firebasestorage.app",  messagingSenderId: "579367066726",  appId: "1:579367066726:web:849c8d55a28db6a9b621a7"}; // Initialize Firebaseconst app = initializeApp(firebaseConfig);
const firebaseConfig = {
  apiKey: "AIzaSyA2BVXBT6eKXYM8eRrqW3UXhKWvKnMmE4w",
  authDomain: "on-track-agent.firebaseapp.com",
  projectId: "on-track-agent",
  storageBucket: "on-track-agent.firebasestorage.app",
  messagingSenderId: "579367066726",
  appId: "1:579367066726:web:849c8d55a28db6a9b621a7",
};
firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

function sendMessageToClients(data) {
  clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((windowClients) => {
      windowClients.forEach((client) => {
        client.postMessage(data);
      });
    });
}

messaging.onMessage(function (payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/images/ontrack_logo.png",
  };
  if (!("Notification" in window)) {
  } else if (Notification.permission === "granted") {
    // If it's okay let's create a notification
    var notification = new Notification(notificationTitle, notificationOptions);

    notification.onclick = function (event) {
      event.preventDefault();
      if (payload.data?.stream_id) {
        window.open(
          `${window.location.origin}/live-streams/${payload.data.stream_id}`,
          "_blank"
        );
      } else {
        window.open(
          `${window.location.origin}/channel/${payload.data.channel_id}`,
          "_blank"
        );
      }
      notification.close();
    };
  }
});

/* messaging.onclick = function(event) {

  event.preventDefault();
  window.open(payload.fcmOptions?.link , '_blank');
  notification.close();
} */

/* 
messaging.onBackgroundMessage(payload => {

 // const title = payload.notification.title

  const notificationOptions = {
    body: payload.notification.body
  }
  return self.registration.showNotification(notificationOptions)
}) */
messaging.onBackgroundMessage(function (payload) {
  // Initialize variables for notification content
  let notificationBody = "";
  let notificationTitle = "";
  let url = "";

  try {
    // Parse the body field, which is a stringified JSON

    // Extract title and body for notification display
    notificationTitle = payload.notification?.title || "Default Title";
    notificationBody = payload.notification?.body || "Default body message";

    // Extract the URL from data if available
    url = ""; // Fallback to empty if no URL provided
  } catch (error) {

    notificationTitle = "Error";
    notificationBody = "There was an error processing the notification.";
  }

  // Define options for the notification
  const notificationOptions = {
    body: notificationBody,
    image: "/images/notification-logo.png",
    icon: "/favicon.ico",
    // data: { url }, // Store the URL in the data for notification click handling
  };

  sendMessageToClients({ type: "BACKGROUND_NOTIFICATION_PD_DADA", payload });

  // Show the notification using the Service Worker
  self.registration.showNotification(notificationTitle, notificationOptions);

  // Redundant code cleanup (delete extra lines if necessary)
});
