// src/firebase/userActions.js
// All admin actions for users — block, unblock, remove, delete content

import {
  doc, getDoc, updateDoc, deleteDoc,
  collection, getDocs, writeBatch, query, where
} from "firebase/firestore";
import { ref, deleteObject, listAll } from "firebase/storage";
import { db, storage } from "./config";

// ─── Delete all files in Firebase Storage for a user ───────────────────────
async function deleteStorageFolder(path) {
  try {
    const folderRef = ref(storage, path);
    const list = await listAll(folderRef);
    const deletes = list.items.map((item) => deleteObject(item));
    await Promise.all(deletes);
  } catch (e) {
    // folder may not exist — ignore
  }
}

// ─── Delete ALL content (posts, videos, listings) of a user ────────────────
export async function deleteUserContent(uid) {
  const batch = writeBatch(db);
  let deletedCount = 0;

  // Delete posts
  const postsQ = query(collection(db, "posts"), where("userId", "==", uid));
  const postsSnap = await getDocs(postsQ);
  postsSnap.forEach((d) => { batch.delete(d.ref); deletedCount++; });

  // Delete videos
  const videosQ = query(collection(db, "videos"), where("userId", "==", uid));
  const videosSnap = await getDocs(videosQ);
  videosSnap.forEach((d) => { batch.delete(d.ref); deletedCount++; });

  // Delete car listings
  const listingsQ = query(collection(db, "listings"), where("userId", "==", uid));
  const listingsSnap = await getDocs(listingsQ);
  listingsSnap.forEach((d) => { batch.delete(d.ref); deletedCount++; });

  // Delete chats involving the user
  const chatsQ = query(collection(db, "chats"), where("participants", "array-contains", uid));
  const chatsSnap = await getDocs(chatsQ);
  chatsSnap.forEach((d) => { batch.delete(d.ref); deletedCount++; });

  await batch.commit();

  // Delete Storage files (profile pic, videos, post images)
  await deleteStorageFolder(`users/${uid}`);
  await deleteStorageFolder(`posts/${uid}`);
  await deleteStorageFolder(`videos/${uid}`);

  return deletedCount;
}

// ─── BLOCK USER ─────────────────────────────────────────────────────────────
// Sets blocked: true in Firestore + deletes all their content
export async function blockUser(uid) {
  const deletedCount = await deleteUserContent(uid);

  await updateDoc(doc(db, "users", uid), {
    blocked: true,
    blockedAt: new Date().toISOString(),
    blockedContentCount: deletedCount,
  });

  return deletedCount;
}

// ─── UNBLOCK USER ───────────────────────────────────────────────────────────
export async function unblockUser(uid) {
  await updateDoc(doc(db, "users", uid), {
    blocked: false,
    unblockedAt: new Date().toISOString(),
  });
}

// ─── PERMANENTLY REMOVE USER ────────────────────────────────────────────────
// Deletes content + Firestore user doc
// NOTE: to also delete Firebase Auth account, call a Cloud Function
export async function removeUser(uid) {
  const deletedCount = await deleteUserContent(uid);

  // Delete the user's Firestore document
  await deleteDoc(doc(db, "users", uid));

  // NOTE: Firebase Auth user deletion requires Admin SDK (Cloud Function)
  // See src/firebase/cloudFunctions.js for the callable function

  return deletedCount;
}

// ─── REMOVE A SINGLE POST ───────────────────────────────────────────────────
export async function removePost(postId, userId) {
  await deleteDoc(doc(db, "posts", postId));
  await deleteStorageFolder(`posts/${userId}/${postId}`);
}

// ─── REMOVE A SINGLE VIDEO ──────────────────────────────────────────────────
export async function removeVideo(videoId, userId) {
  await deleteDoc(doc(db, "videos", videoId));
  await deleteStorageFolder(`videos/${userId}/${videoId}`);
}

// ─── REMOVE A SINGLE LISTING ────────────────────────────────────────────────
export async function removeListing(listingId) {
  await deleteDoc(doc(db, "listings", listingId));
}

// ─── GET USER CONTENT COUNT ─────────────────────────────────────────────────
export async function getUserContentCount(uid) {
  const [posts, videos, listings] = await Promise.all([
    getDocs(query(collection(db, "posts"), where("userId", "==", uid))),
    getDocs(query(collection(db, "videos"), where("userId", "==", uid))),
    getDocs(query(collection(db, "listings"), where("userId", "==", uid))),
  ]);
  return {
    posts: posts.size,
    videos: videos.size,
    listings: listings.size,
    total: posts.size + videos.size + listings.size,
  };
}
