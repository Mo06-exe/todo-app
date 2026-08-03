"use client"
import { useState, useEffect } from 'react';

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [newTopic, setNewTopic] = useState('');
  const [newCustomTopic, setNewCustomTopic] = useState('');

  const [selectedTask, setSelectedTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [editCustomTopic, setEditCustomTopic] = useState('');

  const [sortBy, setSortBy] = useState('id');
  const [order, setOrder] = useState('asc');

  useEffect(() => {
    fetch('/api/topics')
      .then((response) => response.json())
      .then((data) => setTopics(data))
      .catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ sortBy, order });
    fetch(`/api/tasks?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setTasks(data))
      .catch((error) => console.error(error));
  }, [sortBy, order]);

  const selectTask = (task) => {
    setSelectedTask(task);
    setEditTitle(task.title || '');
    setEditDescription(task.description || '');
    setEditDueDate(task.due_date || '');
    setEditTopic(task.topic?.id?.toString() || '');
    setEditCustomTopic('');
  };

  
  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <label>
          Sort by:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginLeft: '8px' }}>
            <option value="topic">Topic</option>
            <option value="status">Status</option>
            <option value="due_date">Due Date</option>
          </select>
        </label>
        <label>
          Order:
          <select value={order} onChange={(e) => setOrder(e.target.value)} style={{ marginLeft: '8px' }}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
      </div>

      {tasks.length > 0 ? (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => selectTask(task)}
                style={{
                  cursor: 'pointer',
                  background: selectedTask?.id === task.id ? '#eef6ff' : 'transparent',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  padding: '8px',
                  width: '100%',
                  textAlign: 'left',
                }}
              >
                <strong>{task.title}</strong> — {task.topic?.name || 'No Topic'}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Tasks are not available yet.</p>
      )}

      {/* Inserting a new task */
      <form onSubmit={async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const title = formData.get('title');
        const description = formData.get('description');
        const due_date = formData.get('due_date');
        const topicIdValue = formData.get('topic_id');
        const topic_name = formData.get('topic_name');

        const body = {
          title,
          description,
          due_date,
          topic_id: topicIdValue === 'custom' ? null : Number(topicIdValue),
          topic_name: topicIdValue === 'custom' ? topic_name : null,
        };

        // send a POST request to the API route
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });
        
        if (response.ok) {
          // task created successfully, refresh the tasks list
          const newTask = await response.json();
          setTasks([...tasks, newTask]);
          setSelectedTopic('');
          setCustomTopic('');
        } else {
          console.error('Failed to create task');
        }

      }}>
        <input type="text" name="title" placeholder="Title" required />
        <input type="text" name="description" placeholder="Description" required />
        <input type="date" name="due_date" required />
        <select
          name="topic_id"
          value={newTopic}
          onChange={(e) => {
            setNewTopic(e.target.value);
            if (e.target.value !== 'custom') {
              setNewCustomTopic('');
            }
          }}
          required
        >
          <option value="">Select Topic</option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.name}
            </option>
          ))}
          <option value="custom">Create new topic</option>
        </select>
        {newTopic === 'custom' ? (
          <input
            type="text"
            name="topic_name"
            placeholder="New topic name"
            value={newCustomTopic}
            onChange={(e) => setNewCustomTopic(e.target.value)}
            required
          />
        ) : null}
        <button type="submit">Add Task</button>
      </form>
      }

      <h2>Edit Selected Task</h2>
      {selectedTask ? (
        <form onSubmit={async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const title = formData.get('title');
          const description = formData.get('description');
          const due_date = formData.get('due_date');
          const topicIdValue = formData.get('topic_id');
          const topic_name = formData.get('topic_name');

          const body = {
            title,
            description,
            due_date,
            topic_id: topicIdValue === 'custom' ? null : Number(topicIdValue),
            topic_name: topicIdValue === 'custom' ? topic_name : null,
          };

          const response = await fetch(`/api/tasks/${selectedTask.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          });

          if (response.ok) {
            const updatedTask = await response.json();
            setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
            setSelectedTask(updatedTask);
            setEditTitle(updatedTask.title || '');
            setEditDescription(updatedTask.description || '');
            setEditDueDate(updatedTask.due_date || '');
            setEditTopic(updatedTask.topic?.id?.toString() || '');
            setEditCustomTopic('');
          } else {
            console.error('Failed to update task');
          }
        }}>
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
          />
          <input
            type="text"
            name="description"
            placeholder="Description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            required
          />
          <input
            type="date"
            name="due_date"
            value={editDueDate}
            onChange={(e) => setEditDueDate(e.target.value)}
            required
          />
          <select
            name="topic_id"
            value={editTopic}
            onChange={(e) => {
              setEditTopic(e.target.value);
              if (e.target.value !== 'custom') {
                setEditCustomTopic('');
              }
            }}
            required
          >
            <option value="">Select Topic</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
            <option value="custom">Create new topic</option>
          </select>
          {editTopic === 'custom' ? (
            <input
              type="text"
              name="topic_name"
              placeholder="New topic name"
              value={editCustomTopic}
              onChange={(e) => setEditCustomTopic(e.target.value)}
              required
            />
          ) : null}
          <button type="submit">Save Changes</button>
        </form>
      ) : (
        <p>Select a task above to begin editing it.</p>
      )}
    </div>
  );
}