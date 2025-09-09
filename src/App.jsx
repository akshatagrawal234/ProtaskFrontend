import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider, createTheme, Toolbar, AppBar, Typography, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Button } from '@mui/material';
import TaskIcon from '@mui/icons-material/Task';
import TaskBoard from './components/TaskBoard';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';

const drawerWidth = 240;
const theme = createTheme();

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? children : <Navigate to="/login" />;
}

function MainAppLayout() {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const apiUrl = "http://localhost:5166/api/tasks";

    const fetchTasks = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(apiUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.status === 401) {
                logout();
                navigate('/login');
                return;
            }
            if (!response.ok) throw new Error('Data could not be fetched!');
            const data = await response.json();
            setTasks(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }, [token, navigate, logout]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);
    
    const addTask = async (title) => {
        if (!token) return;
        setError(null);
        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ title: title }) 
            });
            if (!response.ok) throw new Error('Could not add task.');
            await fetchTasks();
        } catch (error) {
            setError("Failed to add task. Please try again.");
        }
    };

    const deleteTask = async (id) => {
        if (!token) return;
        setError(null);
        try {
            const response = await fetch(`${apiUrl}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Could not delete task.');
            await fetchTasks();
        } catch (error) {
            setError("Failed to delete task. Please try again.");
        }
    };

    const toggleTaskStatus = async (taskToUpdate) => {
        if (!token) return;
        setError(null);
        
        const taskPayload = {
            id: taskToUpdate.id,
            title: taskToUpdate.title,
            completed: !taskToUpdate.completed
        };

        try {
            const response = await fetch(`${apiUrl}/${taskToUpdate.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(taskPayload)
            });

            if (!response.ok) {
                throw new Error('Could not update task.');
            }
            
            await fetchTasks();

        } catch (error) {
            setError("Failed to update task. Please try again.");
        }
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                <Toolbar>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        ProTask Dashboard
                    </Typography>
                    <Button color="inherit" onClick={logout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
                }}
            >
                <Toolbar />
                <Box sx={{ overflow: 'auto' }}>
                    <List>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemIcon><TaskIcon /></ListItemIcon>
                                <ListItemText primary="Projects" />
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>
            </Drawer>
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                <Toolbar />
                <TaskBoard
                    tasks={tasks}
                    setTasks={setTasks}
                    addTask={addTask}
                    deleteTask={deleteTask}
                    toggleTaskStatus={toggleTaskStatus}
                    isLoading={isLoading}
                    error={error}
                    token={token} // --- 👇 THE FINAL CHANGE IS HERE 👇 ---
                />
            </Box>
        </Box>
    );
}

function App() {
    return (
        <ThemeProvider theme={theme}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                        path="/dashboard"
                        element={<ProtectedRoute><MainAppLayout /></ProtectedRoute>}
                    />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;

