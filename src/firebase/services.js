import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, query, orderBy, serverTimestamp
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./config";

// ── Wardrobe ──────────────────────────────────────────────────────────

export async function getWardrobeItems(userId) {
  const q = query(
    collection(db, "users", userId, "wardrobe"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addWardrobeItem(userId, item) {
  return addDoc(collection(db, "users", userId, "wardrobe"), {
    ...item,
    createdAt: serverTimestamp(),
  });
}

export async function updateWardrobeItem(userId, itemId, updates) {
  return updateDoc(doc(db, "users", userId, "wardrobe", itemId), updates);
}

export async function deleteWardrobeItem(userId, itemId) {
  return deleteDoc(doc(db, "users", userId, "wardrobe", itemId));
}

// ── Journal ───────────────────────────────────────────────────────────

export async function getJournalEntries(userId) {
  const q = query(
    collection(db, "users", userId, "journal"),
    orderBy("date", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addJournalEntry(userId, entry) {
  return addDoc(collection(db, "users", userId, "journal"), {
    ...entry,
    date: serverTimestamp(),
  });
}

export async function updateJournalEntry(userId, entryId, updates) {
  return updateDoc(doc(db, "users", userId, "journal", entryId), updates);
}

// ── Profile ───────────────────────────────────────────────────────────

export async function getProfile(userId) {
  const snap = await getDocs(collection(db, "users", userId, "profile"));
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function saveProfile(userId, profileData) {
  const snap = await getDocs(collection(db, "users", userId, "profile"));
  if (snap.empty) {
    return addDoc(collection(db, "users", userId, "profile"), {
      ...profileData,
      updatedAt: serverTimestamp(),
    });
  } else {
    return updateDoc(doc(db, "users", userId, "profile", snap.docs[0].id), {
      ...profileData,
      updatedAt: serverTimestamp(),
    });
  }
}

// ── Shop Feedback ─────────────────────────────────────────────────────

export async function saveShopFeedback(userId, itemId, feedback) {
  const ref_ = doc(db, "users", userId, "shopFeedback", itemId);
  return updateDoc(ref_, { feedback, updatedAt: serverTimestamp() }).catch(() =>
    addDoc(collection(db, "users", userId, "shopFeedback"), {
      itemId, feedback, updatedAt: serverTimestamp()
    })
  );
}

// ── Photo Upload ──────────────────────────────────────────────────────

export async function uploadPhoto(userId, file, path) {
  const storageRef = ref(storage, `users/${userId}/${path}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
