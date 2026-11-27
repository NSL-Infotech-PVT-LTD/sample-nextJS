

// import { useEffect } from "react";
// import type { AppProps } from "next/app";
// import { Provider } from "react-redux";
// import { store } from "../store/store";
// import { toast, ToastContainer } from "react-toastify";
// import { onMessage } from "firebase/messaging";
// import { getFirebaseMessaging } from "../firebase/messaging";
// import { requestNotificationPermission } from "../firebase/notification";

// import "react-toastify/dist/ReactToastify.css";
// import "../styles/global.css";
// import Head from "next/head";

// function MyApp({ Component, pageProps }: AppProps) {
//   useEffect(() => {
//     // Request FCM permission and get token
//     requestNotificationPermission().then((token) => {
//       if (token) {
//         // console.log("Device Token:", token);
//         localStorage.setItem("deviceToken", token); // Save token locally

//       }
//     });

//     // Set up foreground message listener - only show toast when app is in focus
//     const messaging = getFirebaseMessaging();
//     if (messaging) {
//       onMessage(messaging, (payload) => {
//         console.log("Foreground message received. ", payload);
//         // Only show toast notification when app is in focus and user is actively viewing the page
//         // Background notifications are handled by service worker
//           toast.info(`New notification: ${payload.data?.title || payload.notification?.title}`);
//       });
//     }
//   }, []);

//   // Background messages are handled by the service worker (firebase-messaging-sw.js)
//   // No need for additional background message listener here


//   return (
//     <>
//       <Head>
//         <title>RentNDeliver</title>
//         <meta name="description" content="Admin panel for RentNDeliver" />
//         <link rel="icon" href="/images/Logo.png" />
//       </Head>
//       <Provider store={store}>
//         <Component {...pageProps} />
//         <ToastContainer position="top-right" autoClose={2000} hideProgressBar />
//       </Provider>
//     </>
//   );
// }


// export default MyApp;


import { useEffect } from "react";
import type { AppProps } from "next/app";
import { Provider } from "react-redux";
import { store } from "../store/store";
import { toast, ToastContainer } from "react-toastify";
import { onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "../firebase/messaging";
import { requestNotificationPermission } from "../firebase/notification";
import { useRouter } from "next/router";

import "react-toastify/dist/ReactToastify.css";
import "../styles/global.css";
import Head from "next/head";

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  useEffect(() => {
    // Request FCM permission and get token
    requestNotificationPermission().then((token) => {
      if (token) {
        // console.log("Device Token:", token);
        localStorage.setItem("deviceToken", token); // Save token locally
      }
    });

    // Set up foreground message listener - only show toast when app is in focus
    const messaging = getFirebaseMessaging();
    if (messaging) {
      onMessage(messaging, (payload) => {
        console.log("Foreground message received. ", payload);
        
        // Extract data for routing
        const notificationType = payload.data?.type;
        const itemId = payload.data?.id;
        
        // Show toast with click action
        const toastMessage = `${payload.notification?.title}: ${payload.notification?.body}`;
        
        toast.info(toastMessage, {
          onClick: () => {
            // Handle click in foreground
            let redirectUrl = '/admin/dashboard';
            
            switch(notificationType) {
              case 'car_added':
                redirectUrl = itemId ? `/carList/view/${itemId}` :  'carList/view/';
                break;
                   case 'agent_by_road_added':
                redirectUrl = itemId ? `/deliveryAgent/view/${itemId}` : '/deliveryAgent/view/';
                break;
              
              case 'agent_by_air_added':
                redirectUrl = itemId ? `/DeliveryAgentByAir/view/${itemId}` : '/DeliveryAgentByAir/view/';
                break;
            }
            
            router.push(redirectUrl);
          },
          autoClose: 5000, // Keep it longer so user can click
        });
      });
    }

    // Listen for navigation messages from service worker
    const handleServiceWorkerMessage = (event: MessageEvent) => {
      if (event.data.type === 'NAVIGATE_TO') {
        router.push(event.data.url);
      }
    };

    // Add service worker message listener
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
      
      // Also check if service worker is ready
      navigator.serviceWorker.ready.then((registration) => {
      });
    }

    // Cleanup function
    return () => {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
      }
    };
  }, [router]);

  // Background messages are handled by the service worker (firebase-messaging-sw.js)
  // No need for additional background message listener here

  return (
    <>
      <Head>
        <title>RentNDeliver</title>
        <meta name="description" content="Admin panel for RentNDeliver" />
        <link rel="icon" href="/images/Logo.png" />
      </Head>
      <Provider store={store}>
        <Component {...pageProps} />
        <ToastContainer position="top-right" autoClose={2000} hideProgressBar />
      </Provider>
    </>
  );
}

export default MyApp;