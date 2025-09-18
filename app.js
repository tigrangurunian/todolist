// Initialize todos array
let todos = [];

// DOM Elements
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');

// Add event listener for Enter key
todoInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// Function to add a new todo via API
async function addTodo() {
    const todoText = todoInput.value.trim();
    if (!todoText) return;
    try {
        const res = await fetch('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: todoText })
        });
        if (!res.ok) throw new Error('Failed to add todo');
        const created = await res.json();
        todos.unshift(created);
        renderTodos();
        todoInput.value = '';
    } catch (err) {
        console.error(err);
        alert('Erreur: impossible d\'ajouter la tâche.');
    }
}

// Function to toggle todo completion status via API
async function toggleTodo(id) {
    const target = todos.find(t => t.id === id);
    if (!target) return;
    try {
        const res = await fetch(`/api/todos/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: !target.completed })
        });
        if (!res.ok) throw new Error('Failed to update todo');
        const updated = await res.json();
        todos = todos.map(t => (t.id === id ? updated : t));
        renderTodos();
    } catch (err) {
        console.error(err);
        alert('Erreur: impossible de mettre à jour la tâche.');
    }
}

// Function to delete a todo via API
async function deleteTodo(id) {
    try {
        const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
        if (!res.ok && res.status !== 204) throw new Error('Failed to delete todo');
        todos = todos.filter(t => t.id !== id);
        renderTodos();
    } catch (err) {
        console.error(err);
        alert('Erreur: impossible de supprimer la tâche.');
    }
}

// Load todos from backend API
async function loadTodos() {
    try {
        const res = await fetch('/api/todos');
        if (!res.ok) throw new Error('Failed to load todos');
        todos = await res.json();
        renderTodos();
    } catch (err) {
        console.error(err);
        alert('Erreur: impossible de charger les tâches.');
    }
}

// Function to render todos
function renderTodos() {
    todoList.innerHTML = '';
    
    todos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) {
            li.classList.add('completed');
        }
        
        li.innerHTML = `
            <span onclick="toggleTodo(${todo.id})">${todo.text}</span>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">Delete</button>
        `;
        
        todoList.appendChild(li);
    });
}

// Initial load
loadTodos();
