"use client"
import { useState, useEffect } from 'react';

const STATUS_OPTIONS = ['Todo', 'InProgress', 'Complete'];

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState('active'); // 'active' | 'archived'
  const [sortBy, setSortBy] = useState('due_date');
  const [order, setOrder] = useState('asc');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formCustomTopic, setFormCustomTopic] = useState('');

  useEffect(() => {
    fetch('/api/topics')
      .then((res) => res.json())
      .then(setTopics)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ sortBy, order, archived: String(view === 'archived') });
    fetch(`/api/tasks?${params.toString()}`)
      .then((res) => res.json())
      .then(setTasks)
      .catch(console.error);
  }, [sortBy, order, view]);

  const refetchTasks = () => {
    const params = new URLSearchParams({ sortBy, order, archived: String(view === 'archived') });
    fetch(`/api/tasks?${params.toString()}`)
      .then((res) => res.json())
      .then(setTasks)
      .catch(console.error);
  };

  const resetForm = () => {
    setEditingTaskId(null);
    setFormTitle('');
    setFormDescription('');
    setFormDueDate('');
    setFormTopic('');
    setFormCustomTopic('');
    setShowForm(false);
  };

  const openEditForm = (task) => {
    setEditingTaskId(task.id);
    setFormTitle(task.title || '');
    setFormDescription(task.description || '');
    setFormDueDate(task.due_date || '');
    setFormTopic(task.topic?.id?.toString() || '');
    setFormCustomTopic('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = {
      title: formTitle,
      description: formDescription,
      due_date: formDueDate,
      topic_id: formTopic === 'custom' ? null : Number(formTopic),
      topic_name: formTopic === 'custom' ? formCustomTopic : null,
    };

    const url = editingTaskId ? `/api/tasks/${editingTaskId}` : '/api/tasks';
    const method = editingTaskId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      if (formTopic === 'custom') {
        fetch('/api/topics').then((r) => r.json()).then(setTopics);
      }
      refetchTasks();
      resetForm();
    } else {
      console.error('Failed to save task');
    }
  };

  const updateTask = async (id, patch) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      refetchTasks();
    } else {
      console.error('Failed to update task');
    }
  };

  const isOverdue = (task) => {
    if (task.status === 'Complete') return false;
    const due = new Date(task.due_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  };

  const visibleTasks = tasks.filter((t) =>
    t.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 fixed top-0 w-full z-50 flex items-center justify-between px-8 h-16">
        <span className="text-xl font-bold text-blue-600">FocusTask</span>
        <input
          className="bg-gray-100 border-none rounded-full py-2 px-4 text-sm w-64 focus:ring-2 focus:ring-blue-200 outline-none"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      <div className="flex flex-1 pt-16">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col gap-2 p-4 bg-gray-50 border-r border-gray-200 w-64 shrink-0">
          <div className="px-2 py-4">
            <h2 className="text-xl font-semibold text-blue-600">My Work</h2>
          </div>
          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setView('active')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                view === 'active'
                  ? 'bg-blue-100 text-blue-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Active Tasks
            </button>
            <button
              onClick={() => setView('archived')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                view === 'archived'
                  ? 'bg-blue-100 text-blue-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Archived Tasks
            </button>
          </nav>
          <div className="mt-auto pt-4 border-t border-gray-200">
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
            >
              + New Task
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-8 py-10">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-semibold">
                {view === 'active' ? 'Active Tasks' : 'Archived Tasks'}
              </h1>
              <div className="flex items-center gap-3 text-sm">
                <label className="flex items-center gap-2">
                  Sort by:
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="due_date">Due Date</option>
                    <option value="status">Status</option>
                    <option value="topic">Topic</option>
                  </select>
                </label>
                <label className="flex items-center gap-2">
                  Order:
                  <select
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Inline create/edit form */}
            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="mb-8 p-5 bg-white border border-gray-200 rounded-xl flex flex-col gap-3"
              >
                <h2 className="font-semibold text-lg">
                  {editingTaskId ? 'Edit Task' : 'New Task'}
                </h2>
                <input
                  className="border border-gray-300 rounded px-3 py-2"
                  placeholder="Title"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
                <input
                  className="border border-gray-300 rounded px-3 py-2"
                  placeholder="Description"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  required
                />
                <input
                  type="date"
                  className="border border-gray-300 rounded px-3 py-2"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  required
                />
                <select
                  className="border border-gray-300 rounded px-3 py-2"
                  value={formTopic}
                  onChange={(e) => setFormTopic(e.target.value)}
                  required
                >
                  <option value="">Select Topic</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                  <option value="custom">Create new topic</option>
                </select>
                {formTopic === 'custom' && (
                  <input
                    className="border border-gray-300 rounded px-3 py-2"
                    placeholder="New topic name"
                    value={formCustomTopic}
                    onChange={(e) => setFormCustomTopic(e.target.value)}
                    required
                  />
                )}
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700">
                    {editingTaskId ? 'Save Changes' : 'Add Task'}
                  </button>
                  <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-gray-300">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Task list */}
            {visibleTasks.length === 0 ? (
              <p className="text-gray-500">
                {view === 'active' ? 'No active tasks.' : 'No archived tasks.'}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {visibleTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4"
                  >
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <span className={`font-medium ${task.status === 'Complete' ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="bg-gray-100 px-2 py-0.5 rounded-full">
                          {task.topic?.name || 'No Topic'}
                        </span>
                        <span className={isOverdue(task) ? 'text-red-600 font-semibold' : ''}>
                          Due {task.due_date}{isOverdue(task) ? ' - Overdue' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {view === 'active' && (
                        <select
                          value={task.status}
                          onChange={(e) => updateTask(task.id, { status: e.target.value })}
                          className="border border-gray-300 rounded px-2 py-1 text-sm"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      )}

                      {view === 'active' ? (
                        <>
                          <button
                            onClick={() => openEditForm(task)}
                            className="text-gray-500 hover:text-blue-600 px-2"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => updateTask(task.id, { is_archived: true })}
                            className="text-gray-500 hover:text-red-600 px-2"
                            title="Archive"
                          >
                            Archive
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => updateTask(task.id, { is_archived: false })}
                          className="text-blue-600 hover:underline px-2"
                          title="Restore"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
