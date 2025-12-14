"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";

import { auth } from "./_utils/firebase";
import { useAuth } from "./_utils/auth-context";
import {
  getTasksForUser,
  addTaskForUser,
  updateTaskCompleted,
  deleteTask,
  updateTask,
} from "./_utils/tasks";

import Modal from "./_components/Modal";
import TaskCard from "./_components/TaskCard";

export default function HomePage() {
  const { user, loading } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [creating, setCreating] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all"); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState("all"); // all | high | medium | low
  const [sortBy, setSortBy] = useState("createdDesc"); // createdDesc | createdAsc | priorityHigh | priorityLow

  const priorityRank = { high: 3, medium: 2, low: 1 };

  const visibleTasks = tasks
    // FILTER: completion
    .filter((t) => {
      if (statusFilter === "active") return !t.completed;
      if (statusFilter === "completed") return t.completed;
      return true; // all
    })
    // FILTER: priority
    .filter((t) => {
      if (priorityFilter === "all") return true;
      return (t.priority || "medium") === priorityFilter;
    })
    // SORT
    .slice()
    .sort((a, b) => {
      if (sortBy === "createdAsc")
        return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortBy === "createdDesc")
        return (b.createdAt || 0) - (a.createdAt || 0);

      const ar = priorityRank[a.priority || "medium"];
      const br = priorityRank[b.priority || "medium"];

      if (sortBy === "priorityHigh") return br - ar; // high -> low
      if (sortBy === "priorityLow") return ar - br; // low -> high

      return 0;
    });

  // Load tasks when user logs in
  useEffect(() => {
    // when logged out, stop loading + clear tasks
    if (!user) {
      setTasks([]);
      setTasksLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchTasks() {
      setTasksLoading(true);
      try {
        const data = await getTasksForUser(user.uid);
        if (!cancelled) setTasks(data);
      } catch (err) {
        console.error("Error loading tasks:", err);
        if (!cancelled) setTasks([]); // avoid stuck UI
      } finally {
        if (!cancelled) setTasksLoading(false);
      }
    }

    fetchTasks();

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleSaveTask(e) {
    e.preventDefault();
    if (!newTitle.trim() || !user) return;

    setCreating(true);

    try {
      if (editingTask) {
        // Edit
        const updates = {
          title: newTitle.trim(),
          priority: newPriority,
        };

        await updateTask(editingTask.id, updates);

        setTasks((prev) =>
          prev.map((t) => (t.id === editingTask.id ? { ...t, ...updates } : t))
        );
      } else {
        // Create
        const task = await addTaskForUser(user.uid, {
          title: newTitle.trim(),
          priority: newPriority,
        });

        setTasks((prev) => [...prev, task]);
      }

      // reset modal
      setNewTitle("");
      setNewPriority("medium");
      setEditingTask(null);
      setIsModalOpen(false);
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleCompleted(taskId, completed) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed } : t))
    );
    await updateTaskCompleted(taskId, completed);
  }

  async function handleDelete(taskId) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    await deleteTask(taskId);
  }

  // While auth state is loading
  if (loading) {
    return (
      <main className="max-w-md mx-auto p-6">
        <p>Loading...</p>
      </main>
    );
  }

  // If user is not logged in
  if (!user) {
    return (
      <main className="max-w-md mx-auto p-6 space-y-4">
        <h1 className="text-2xl font-semibold text-center">TaskForge</h1>
        <p className="text-center text-gray-600">
          Please sign in or create an account to manage your to-do list.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/sign-in"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="border px-4 py-2 rounded hover:bg-gray-100 cursor-pointer"
          >
            Sign Up
          </Link>
        </div>
      </main>
    );
  }

  // Logged-in view
  return (
    <main className="max-w-md mx-auto p-6 space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">TaskForge</h1>
          <p className="text-sm text-gray-600">Signed in as {user.email}</p>
        </div>
        <button
          onClick={() => {
            setStatusFilter("all");
            setPriorityFilter("all");
            setSortBy("createdDesc");
            signOut(auth);
          }}
          className="text-sm text-red-600 underline cursor-pointer"
        >
          Sign Out
        </button>
      </header>

      <div className="flex justify-between items-center mt-2">
        <h2 className="text-lg font-semibold">Your Tasks</h2>
        <button
          onClick={() => {
            setEditingTask(null);
            setNewTitle("");
            setNewPriority("medium");
            setIsModalOpen(true);
          }}
          className="
            bg-blue-600 
            text-white 
            px-3 
            py-1.5 
            rounded 
            text-sm
            hover:bg-blue-700 
            cursor-pointer
          "
        >
          + New Task
        </button>
      </div>

      <div className="flex flex-col gap-2 border rounded p-3">
        <div className="flex gap-2 items-center">
          <label className="text-sm text-gray-700 w-20">Status</label>
          <select
            className="border rounded p-2 text-sm flex-1 cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="flex gap-2 items-center">
          <label className="text-sm text-gray-700 w-20">Priority</label>
          <select
            className="border rounded p-2 text-sm flex-1 cursor-pointer"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex gap-2 items-center">
          <label className="text-sm text-gray-700 w-20">Sort</label>
          <select
            className="border rounded p-2 text-sm flex-1 cursor-pointer"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdDesc">Newest first</option>
            <option value="createdAsc">Oldest first</option>
            <option value="priorityHigh">Priority: High → Low</option>
            <option value="priorityLow">Priority: Low → High</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("all");
            setPriorityFilter("all");
            setSortBy("createdDesc");
          }}
          className="text-sm underline text-gray-600 cursor-pointer self-end"
        >
          Reset
        </button>
      </div>

      {/* Task list */}
      <section className="mt-2 space-y-2">
        {tasksLoading ? (
          <p className="text-gray-500 text-sm">Loading tasks...</p>
        ) : visibleTasks.length === 0 ? (
          <p className="text-gray-500 text-sm">
            You don&apos;t have any tasks yet or no tasks match your filters.
            Click &quot;+ New Task&quot; to get started.
          </p>
        ) : (
          visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={(completed) =>
                handleToggleCompleted(task.id, completed)
              }
              onDelete={() => handleDelete(task.id)}
              onEdit={() => {
                setEditingTask(task);
                setNewTitle(task.title);
                setNewPriority(task.priority || "medium");
                setIsModalOpen(true);
              }}
            />
          ))
        )}
      </section>

      {/* Modal for creating a new task */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className="text-xl font-semibold mb-4">
          {editingTask ? "Edit Task" : "Create New Task"}
        </h2>
        <form onSubmit={handleSaveTask} className="space-y-3">
          <input
            type="text"
            placeholder="Task title"
            className="border w-full p-2 rounded"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />

          <label className="block text-sm text-gray-700">
            Priority
            <select
              className="border w-full p-2 rounded mt-1"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setEditingTask(null);
              }}
              className="px-3 py-2 text-sm border rounded hover:bg-gray-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="
                px-4 
                py-2 
                text-sm 
                bg-blue-600 
                text-white 
                rounded 
                hover:bg-blue-700 
                cursor-pointer
                disabled:opacity-60 
                disabled:cursor-not-allowed
              "
            >
              {creating
                ? editingTask
                  ? "Saving..."
                  : "Creating..."
                : editingTask
                ? "Save Changes"
                : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
