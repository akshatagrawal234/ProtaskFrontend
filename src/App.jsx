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

// --- 👇 THIS IS THE KEY CHANGE FOR DEPLOYMENT 👇 ---
// Read the API URL from an environment variable.
// VITE_ is a special prefix for environment variables in Vite projects.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5166";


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
    
    // Use the configured API_BASE_URL
    const apiUrl = `${API_BASE_URL}/api/tasks`;
    const authApiUrl = `${API_BASE_URL}/api/auth`;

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
    }, [token, navigate, logout, apiUrl]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);
    
    // ... all other functions (addTask, deleteTask, etc.) remain the same
    // as they already use the 'apiUrl' variable.

    const handleApiCall = async (apiCall) => {
        setError(null);
        try {
            const response = await apiCall();
            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(errorData || 'An API error occurred.');
            }
            await fetchTasks();
        } catch (err) {
            setError(err.message);
        }
    };
    
    const addTask = (title) => handleApiCall(() =>
        fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ title: title }) 
        })
    );

    const deleteTask = (id) => handleApiCall(() =>
        fetch(`${apiUrl}/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
    );

    const toggleTaskStatus = (taskToUpdate) => {
        const taskPayload = {
            id: taskToUpdate.id,
            title: taskToUpdate.title,
            completed: !taskToUpdate.completed
        };
        handleApiCall(() =>
            fetch(`${apiUrl}/${taskToUpdate.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(taskPayload)
            })
        );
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
                    token={token}
                />
            </Box>
        </Box>
    );
}

// All other components (App, LoginPage, RegisterPage) need to be updated
// to use the API_BASE_URL variable for their API calls as well.

function App() {
    return (
        <ThemeProvider theme={theme}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage apiUrl={authApiUrl} />} />
                    <Route path="/register" element={<RegisterPage apiUrl={authApiUrl} />} />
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