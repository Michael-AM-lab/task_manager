
"use client";

import { useEffect, useState } from "react";

type Task = {
  id: number;
  title: string;
  description: string | null;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  createdAt: string;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [editingId, setEditingId] = useState<number | null>(null);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
 });

  // Fetch tasks
  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch("/api/tasks");

        if (!response.ok) {
          throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();
        setTasks(data);
      } catch (error) {
        console.error(error);
        setError("Could not load tasks.");
      } finally {
        setLoading(false);
      }
    }

    fetchTasks();
  }, []);

  // Create task
  async function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          priority,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create task");
      }

      const newTask = await response.json();

      setTasks((previous) => [...previous, newTask]);
      resetForm();
    } catch (error) {
      console.error(error);
      setError("Could not create task.");
    }
  }

  // Update task details
  async function updateTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingId === null) return;

    setError("");

    try {
      const response = await fetch(`/api/tasks/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          priority,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingId ? updatedTask : task
        )
      );

      resetForm();
    } catch (error) {
      console.error(error);
      setError("Could not update task.");
    }
  }

  // Update task status
  async function updateStatus(
    id: number,
    status: Task["status"]
  ) {
    setError("");

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((task) =>
          task.id === id ? updatedTask : task
        )
      );
    } catch (error) {
      console.error(error);
      setError("Could not update task status.");
    }
  }

  // Delete task
  async function deleteTask(id: number) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    } catch (error) {
      console.error(error);
      setError("Could not delete task.");
    }
  }

  // Edit task
  function handleEdit(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
  }

  // Reset form
  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
  }

  // Dashboard statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "PENDING"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const progress = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white p-6 md:flex md:flex-col">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
              ✓
            </div>

            <span className="text-xl font-bold">
              TaskFlow
            </span>
          </div>

          <div className="mt-10">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Workspace
            </p>

            <nav className="space-y-2">

              <a
                href="#dashboard"
                className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 font-medium text-blue-700"
              >
                <span>▦</span>
                Dashboard
              </a>

              <a
                href="#tasks"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
              >
                <span>☑</span>
                My Tasks
              </a>

              <a
                href="#progress"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
              >
                <span>◷</span>
                Progress
              </a>

            </nav>
          </div>

          <div className="mt-auto rounded-xl bg-blue-50 p-4">
            <p className="font-semibold text-blue-900">
              Stay productive!
            </p>

            <p className="mt-2 text-sm text-blue-700">
              Keep organising your work and completing your goals.
            </p>
          </div>

        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5 lg:px-10">

            <div>
              <h1 className="text-xl font-bold">
                Dashboard
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Welcome back! Here's your productivity overview.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">
                  My Workspace
                </p>
                <p className="text-xs text-gray-500">
                  Task Manager
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                T
              </div>
            </div>

          </header>

          {/* DASHBOARD BODY */}
          <div id="dashboard" className="mx-auto max-w-7xl space-y-8 p-6 lg:p-10">

            {/* PAGE TITLE */}
            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>
                <h2 className="text-2xl font-bold">
                  Overview
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Track your tasks and monitor your progress.
                </p>
              </div>

              <a
                href="#add-task"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                + Add New Task
              </a>

            </div>

            {/* STATISTICS */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Total Tasks
                </p>

                <h3 className="mt-3 text-3xl font-bold">
                  {totalTasks}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All your tasks
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Pending Tasks
                </p>

                <h3 className="mt-3 text-3xl font-bold text-yellow-600">
                  {pendingTasks}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Waiting to be started
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  In Progress
                </p>

                <h3 className="mt-3 text-3xl font-bold text-blue-600">
                  {inProgressTasks}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Currently being worked on
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Completed Tasks
                </p>

                <h3 className="mt-3 text-3xl font-bold text-green-600">
                  {completedTasks}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Successfully completed
                </p>
              </div>

            </section>

            {/* PROGRESS */}
            <section id="progress" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">
                    Overall Progress
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Your completed tasks
                  </p>
                </div>

                <span className="text-2xl font-bold text-blue-600">
                  {progress}%
                </span>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-3 text-sm text-gray-500">
                {completedTasks} out of {totalTasks} tasks completed.
              </p>

            </section>

            {/* TASK FORM */}
            <section id="add-task" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

              <h3 className="text-lg font-semibold">
                {editingId !== null ? "Edit Task" : "Create a New Task"}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Add details about the work you need to complete.
              </p>

              <form
                onSubmit={editingId !== null ? updateTask : addTask}
                className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
              >

                <input
                  type="text"
                  placeholder="Task title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
                >
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                </select>

                <textarea
                  placeholder="Task description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-24 rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500 md:col-span-2"
                />

                <div className="flex gap-3 md:col-span-2">

                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                  >
                    {editingId !== null ? "Save Changes" : "Create Task"}
                  </button>

                  {editingId !== null && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-gray-300 px-5 py-3 text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}

                </div>

              </form>

            </section>

            {/* TASK LIST */}
            <section id="tasks" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <h3 className="text-lg font-semibold">
                    My Tasks
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Manage and organise your tasks.
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  {filteredTasks.length} Tasks
                </span>

              </div>

              {error && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {loading && (
                <p className="mt-6 text-gray-500">
                  Loading tasks...
                </p>
              )}

              {!loading && filteredTasks.length === 0 && (
                <p className="mt-6 rounded-lg bg-gray-50 p-8 text-center text-gray-500">
                  No tasks yet. Create your first task above.
                </p>
              )}

              <div className="mt-6 space-y-4">

                {filteredTasks.map((task) => (

                  <div
                    key={task.id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:border-blue-200 hover:shadow-sm"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {task.title}
                        </h4>

                        <p className="mt-2 text-sm text-gray-500">
                          {task.description || "No description provided"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          task.priority === "HIGH"
                            ? "bg-red-50 text-red-700"
                            : task.priority === "MEDIUM"
                            ? "bg-yellow-50 text-yellow-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {task.priority}
                      </span>

                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-500">
                          Status
                        </label>

                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateStatus(
                              task.id,
                              e.target.value as Task["status"]
                            )
                          }
                          className="rounded-lg border border-gray-300 bg-white p-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="COMPLETED">Completed</option>
                        </select>
                      </div>

                      <div className="flex gap-2">

                        <button
                          type="button"
                          onClick={() => handleEdit(task)}
                          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            </section>

            <footer className="border-t border-gray-200 py-5 text-center text-sm text-gray-400">
              TaskFlow · Stay organised. Stay productive.
            </footer>

          </div>

        </main>

      </div>
    </div>
  );
}
