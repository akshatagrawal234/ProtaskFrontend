import { Card, CardContent, Typography, Checkbox, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { Draggable } from '@hello-pangea/dnd'; // --- UPDATED IMPORT ---

function TaskItem({ task, index, deleteTask, toggleTaskStatus }) {
    return (
        // --- WRAP the entire component in a Draggable ---
        <Draggable draggableId={String(task.id)} index={index}>
            {(provided) => (
                <Card 
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    sx={{ 
                        mb: 2, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        backgroundColor: task.completed ? '#f5f5f5' : '#fff'
                    }}
                >
                    <CardContent sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                        <Checkbox
                            checked={task.completed}
                            onChange={() => toggleTaskStatus(task)}
                        />
                        <Typography 
                            variant="h6" 
                            component="div"
                            sx={{ 
                                textDecoration: task.completed ? 'line-through' : 'none',
                                color: task.completed ? 'text.secondary' : 'text.primary'
                            }}
                        >
                            {task.title}
                        </Typography>
                    </CardContent>
                    <IconButton onClick={() => deleteTask(task.id)} sx={{ mr: 2 }} color="error">
                        <DeleteIcon />
                    </IconButton>
                </Card>
            )}
        </Draggable>
    );
}

export default TaskItem;

