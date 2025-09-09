import { useState } from 'react';
import TaskItem from './TaskItem';
import { Box, TextField, Button, Typography, CircularProgress, Alert, Tabs, Tab } from '@mui/material';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';

// Note: This component now needs the 'token' to make authenticated API calls.
// We will need to update App.jsx to pass it down.
function TaskBoard({ tasks, setTasks, addTask, deleteTask, toggleTaskStatus, isLoading, error, token }) {
    const [newItem, setNewItem] = useState('');
    const [filter, setFilter] = useState('all');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newItem.trim() === "") return;
        addTask(newItem);
        setNewItem('');
    };

    // --- 👇 FINAL VERSION of handleOnDragEnd 👇 ---
    const handleOnDragEnd = async (result) => {
        if (!result.destination) return;

        // Create a new, reordered array for immediate visual feedback
        const items = Array.from(tasks);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        
        // Update the front-end state optimistically
        setTasks(items);

        // Now, send the new order to the back-end API
        const orderedTaskIds = items.map(task => task.id);
        
        try {
            const response = await fetch('http://localhost:5166/api/tasks/reorder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Send the auth token
                },
                body: JSON.stringify(orderedTaskIds)
            });

            if (!response.ok) {
                // If the API call fails, revert the state to prevent UI inconsistency
                setTasks(tasks); 
                console.error("Failed to save the new order.");
            }
        } catch (error) {
            console.error("Error saving the new order:", error);
            setTasks(tasks); // Revert on error
        }
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'all') return true;
        if (filter === 'done') return task.completed;
        if (filter === 'in progress') return !task.completed;
        return true;
    });

    return (
        <Box>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 2, mb: 4 }}>
                <TextField 
                    label="New Task" 
                    variant="outlined" 
                    value={newItem} 
                    onChange={e => setNewItem(e.target.value)} 
                    sx={{ flexGrow: 1 }}
                />
                <Button type="submit" variant="contained">Add</Button>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={filter} onChange={(e, newValue) => setFilter(newValue)}>
                    <Tab label="All" value="all" />
                    <Tab label="Done" value="done" />
                    <Tab label="In Progress" value="in progress" />
                </Tabs>
            </Box>

            {isLoading && <CircularProgress />}
            {error && <Alert severity="error">{error}</Alert>}
            {!isLoading && !error && (
                <DragDropContext onDragEnd={handleOnDragEnd}>
                    <Droppable droppableId="tasks">
                        {(provided) => (
                            <Box {...provided.droppableProps} ref={provided.innerRef}>
                                {filteredTasks.length === 0 ? (
                                    <Typography>No tasks found for the current filter.</Typography>
                                ) : (
                                    filteredTasks.map((task, index) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            index={index}
                                            deleteTask={deleteTask} 
                                            toggleTaskStatus={toggleTaskStatus} 
                                        />
                                    ))
                                )}
                                {provided.placeholder}
                            </Box>
                        )}
                    </Droppable>
                </DragDropContext>
            )}
        </Box>
    );
}

export default TaskBoard;

