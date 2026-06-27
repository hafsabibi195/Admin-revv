# REVV Admin Panel

## Project structure

```
revv-admin/
├── public/
│   └── index.html
├── src/
│   ├── firebase/
│   │   ├── config.js          ← Firebase config (fill this in)
│   │   ├── userActions.js     ← Block / remove / delete content functions
│   │   └── cloudFunctions.js  ← Delete Firebase Auth user
│   ├── context/
│   │   └── AuthContext.js     ← Admin auth + protection
│   ├── hooks/
│   │   ├── useUsers.js        ← Real-time users from Firestore
│   │   ├── useListings.js     ← Real-time listings
│   │   └── useContent.js      ← Posts, videos, reports
│   ├── components/
│   │   ├── Layout.js          ← Sidebar + topbar
│   │   ├── ConfirmModal.js    ← Reusable confirm dialog
│   │   └── Toast.js           ← Notification toast
│   ├── pages/
│   │   ├── Login.js
│   │   ├── Dashboard.js
│   │   ├── Users.js           ← Block / Unblock / Remove users
│   │   ├── Listings.js        ← Remove listings
│   │   ├── Content.js         ← Remove posts & videos
│   │   ├── Subscriptions.js
│   │   └── Reports.js         ← Resolve / dismiss reports
│   ├── App.js
│   └── App.css
└── package.json
```

---

## Step 1 — Install dependencies

```bash
cd revv-admin
npm install
```

---

## Step 2 — Add your Firebase config

Open `src/firebase/config.js` and paste your config:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

Get it from: Firebase Console → Project Settings → Your Apps → Web App

---

## Step 3 — Create admin user in Firestore

In Firebase Console → Firestore, create this document:

```
Collection: admins
Document ID: <your Firebase Auth UID>
Fields:
  name: "Admin"
  email: "admin@revv.app"
```

Only users in this `admins` collection can log in to the panel.

---

## Step 4 — Firestore collections expected

Make sure your REVV app uses these collection names:

| Collection | Fields needed |
|------------|---------------|
| `users`    | name, email, blocked, isPro, postCount, videoCount, createdAt, idVerified |
| `posts`    | userId, userName, caption, likesCount, flagCount, createdAt |
| `videos`   | userId, userName, title, likesCount, flagCount, createdAt |
| `listings` | userId, sellerName, title, price, location, status, createdAt |
| `reports`  | reporterId, contentType, contentId, contentUserId, reason, resolved, createdAt |
| `admins`   | name, email |

---

## Step 5 — Deploy Cloud Function (for deleting Auth users)

```bash
cd functions
npm install firebase-admin firebase-functions
```

Paste this into `functions/index.js`:

```js
const { onCall } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
admin.initializeApp();

exports.deleteAuthUser = onCall(async (request) => {
  const callerUid = request.auth?.uid;
  if (!callerUid) throw new Error("Unauthenticated");

  const callerDoc = await admin.firestore().doc(`admins/${callerUid}`).get();
  if (!callerDoc.exists) throw new Error("Not authorized");

  const { uid } = request.data;
  await admin.auth().deleteUser(uid);
  return { success: true };
});
```

Deploy:
```bash
firebase deploy --only functions
```

---

## Step 6 — Run locally

```bash
npm start
```

## Step 7 — Deploy to production

```bash
npm run build
firebase deploy --only hosting
```

---

## What each admin action does in Firebase

| Action | Firestore | Storage | Auth |
|--------|-----------|---------|------|
| Block user | Sets `blocked: true`, deletes posts/videos/listings | Deletes user files | — |
| Unblock user | Sets `blocked: false` | — | — |
| Remove user | Deletes user doc + all content | Deletes all files | Deletes via Cloud Function |
| Remove post | Deletes post doc | Deletes post files | — |
| Remove video | Deletes video doc | Deletes video files | — |
| Remove listing | Deletes listing doc | — | — |
