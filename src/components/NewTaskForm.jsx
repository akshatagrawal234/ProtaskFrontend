import { useState } from 'react';

// This component receives the 'addTask' function as a prop from its parent
function NewTaskForm({ addTask }) {
  // State to manage the user's input in the text field
  const [newItem, setNewItem] = useState('');

  // This function runs when the form is submitted
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevents the browser from refreshing the page
    if (newItem === "") return; // Prevent adding empty tasks

    // Call the addTask function that was passed down from App.jsx
    addTask(newItem);

    // Clear the input field for the next entry
    setNewItem('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <div>
        <label htmlFor="item" style={{ marginRight: '0.5rem' }}>New Task</label>
        <input
          value={newItem}
          onChange={e => setNewItem(e.target.value)}
          type="text"
          id="item"
        />
      </div>
      <button style={{ marginTop: '0.5rem' }}>Add</button>
    </form>
  );
}

export default NewTaskForm;
