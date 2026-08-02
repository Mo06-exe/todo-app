"use client"
import { useState, useEffect } from 'react';

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');

  useEffect(() => {
    // fetch here
    fetch('/api/topics')
      .then((response) => response.json())
      .then((data) => setTopics(data))
      .catch((error) => console.error(error));
  }, []);

  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    // fetch here
    fetch('/api/tasks')
      .then((response) => response.json())
      .then((data) => setTasks(data))
      .catch((error) => console.error(error));
  }, []);

  // return (
  //   <div>
  //     {topics.length > 0 ? (
  //       <ul>
  //         {topics.map((topic) => (
  //           // render each topic as a list item
  //           <li key={topic.id}>{topic.name}</li>
  //         ))}
  //       </ul>
  //     ) : (
  //       <p>Topics are not available yet.</p>
  //     )}
  //   </div>
  // );

  

  return (
    <div>
     {/* <select>
        <option value="">Select Topic</option>
        {tasks.map((task) => (
          <option key={task.id} value={task.topic?.id || ''}>
            {task.topic?.name || 'No Topic'}
          </option>
        ))}
      </select> */}
      {tasks.length > 0 ? (
        <ul>
          {tasks.map((task) => (
            // render each task as a list item
            <li key={task.id}>{task.title} {task.topic?.name || 'No Topic'}</li>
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
          value={selectedTopic}
          onChange={(e) => {
            setSelectedTopic(e.target.value);
            if (e.target.value !== 'custom') {
              setCustomTopic('');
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
        {selectedTopic === 'custom' ? (
          <input
            type="text"
            name="topic_name"
            placeholder="New topic name"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            required
          />
        ) : null}
        <button type="submit">Add Task</button>
      </form>
      }
    </div>
  );
}