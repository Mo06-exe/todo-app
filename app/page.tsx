"use client"
import { useState, useEffect } from 'react';

export default function Home() {
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    // fetch here
    fetch('/api/topics')
      .then((response) => response.json())
      .then((data) => setTopics(data))
      .catch((error) => console.error(error));
  }, []);

  return (
    <div>
      {topics.length > 0 ? (
        <ul>
          {topics.map((topic) => (
            // render each topic as a list item
            <li key={topic.id}>{topic.name}</li>
          ))}
        </ul>
      ) : (
        <p>Topics are not available yet.</p>
      )}
    </div>
  );
}