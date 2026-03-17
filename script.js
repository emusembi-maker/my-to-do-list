// Get elements
const input = document.getElementById('input');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('list');
const count = document.getElementById('count');
const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// Tasks array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Save to storage
function saveToStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateCount();
}

// Update count
function updateCount() {
    const active = tasks.filter(t => !t.completed).length;
    count.textContent = `${active} item${active !== 1 ? 's' : ''} left`;
}

// Add task
function addTask() {
    const text = input.value.trim();
    if (!text) return;
    
    tasks.push({
        id: Date.now(),
        text: text,
        completed: false
    });
    
    input.value = '';
    saveToStorage();
    render();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveToStorage();
    render();
}

// Toggle task
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveToStorage();
        render();
    }
}

// Clear completed
function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    saveToStorage();
    render();
}

// Get filtered tasks
function getFiltered() {
    switch(currentFilter) {
        case 'active': return tasks.filter(t => !t.completed);
        case 'completed': return tasks.filter(t => t.completed);
        default: return tasks;
    }
}

// Render tasks
function render() {
    const filtered = getFiltered();
    
    if (filtered.length === 0) {
        list.innerHTML = '<li class="empty-state">no tasks</li>';
        return;
    }
    
    list.innerHTML = filtered.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
            <span class="task-text">${task.text}</span>
            <button class="delete-btn" data-id="${task.id}">×</button>
        </li>
    `).join('');
    
    // Add event listeners
    document.querySelectorAll('.task-item input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', (e) => {
            toggleTask(Number(e.target.dataset.id));
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTask(Number(e.target.dataset.id));
        });
    });
}

// Filter tasks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    });
});

// Event listeners
addBtn.addEventListener('click', addTask);
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
clearBtn.addEventListener('click', clearCompleted);

// Initial render
render();
updateCount();