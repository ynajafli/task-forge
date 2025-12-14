import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

const TASKS_COLLECTION = "tasks";

// Get all tasks for the logged-in user
export async function getTasksForUser(userId) {
  const q = query(
    collection(db, TASKS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "asc")
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Add a new task for this user
export async function addTaskForUser(userId, { title, priority = "medium" }) {
  const payload = {
    userId,
    title,
    priority,
    completed: false,
    createdAt: Date.now(),
  };

  const ref = await addDoc(collection(db, TASKS_COLLECTION), payload);
  return { id: ref.id, ...payload };
}

// Toggle completed flag
export async function updateTaskCompleted(taskId, completed) {
  const ref = doc(db, TASKS_COLLECTION, taskId);
  await updateDoc(ref, { completed });
}

// Update title/priority/etc of a task
export async function updateTask(taskId, updates) {
  const ref = doc(db, TASKS_COLLECTION, taskId);
  await updateDoc(ref, updates);
}

// Delete a task
export async function deleteTask(taskId) {
  const ref = doc(db, TASKS_COLLECTION, taskId);
  await deleteDoc(ref);
}
