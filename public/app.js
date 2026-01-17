// API 基础 URL
const API_BASE_URL = '/api/todos';

// 全局状态
let todos = [];
let currentFilter = 'all';

// DOM 元素
const addTodoForm = document.getElementById('addTodoForm');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const editModal = document.getElementById('editModal');
const editTodoForm = document.getElementById('editTodoForm');
const closeModalBtn = document.getElementById('closeModal');
const cancelEditBtn = document.getElementById('cancelEdit');
const toast = document.getElementById('toast');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  loadTodos();
  setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
  // 添加 Todo 表单提交
  addTodoForm.addEventListener('submit', handleAddTodo);

  // 筛选按钮
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  // 编辑模态框
  closeModalBtn.addEventListener('click', closeEditModal);
  cancelEditBtn.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });
  editTodoForm.addEventListener('submit', handleEditTodo);
}

// 加载所有 Todos
async function loadTodos() {
  try {
    const response = await fetch(API_BASE_URL);
    const result = await response.json();
    
    if (result.success) {
      todos = result.data;
      renderTodos();
      updateStats();
    } else {
      showToast('加载失败：' + result.message, 'error');
    }
  } catch (error) {
    console.error('加载 Todos 失败:', error);
    showToast('网络错误，请稍后重试', 'error');
  }
}

// 渲染 Todos
function renderTodos() {
  // 根据筛选条件过滤
  let filteredTodos = todos;
  if (currentFilter === 'active') {
    filteredTodos = todos.filter(todo => !todo.completed);
  } else if (currentFilter === 'completed') {
    filteredTodos = todos.filter(todo => todo.completed);
  }

  // 清空列表
  todoList.innerHTML = '';

  // 显示空状态或渲染列表
  if (filteredTodos.length === 0) {
    const emptyMessage = currentFilter === 'all' 
      ? '🎉 暂无任务，添加一个开始吧！'
      : currentFilter === 'active'
      ? '✨ 太棒了！没有待完成的任务'
      : '📝 还没有完成的任务';
    
    todoList.innerHTML = `<div class="empty-state"><p>${emptyMessage}</p></div>`;
  } else {
    filteredTodos.forEach(todo => {
      const todoElement = createTodoElement(todo);
      todoList.appendChild(todoElement);
    });
  }

  updateStats();
}

// 创建 Todo 元素
function createTodoElement(todo) {
  const div = document.createElement('div');
  div.className = `todo-item ${todo.completed ? 'completed' : ''}`;
  div.dataset.id = todo.id;

  const createdDate = new Date(todo.createdAt).toLocaleString('zh-CN');
  
  div.innerHTML = `
    <div class="todo-checkbox">
      <input 
        type="checkbox" 
        ${todo.completed ? 'checked' : ''}
        onchange="toggleTodoStatus(${todo.id})"
      >
    </div>
    <div class="todo-content">
      <div class="todo-title">${escapeHtml(todo.title)}</div>
      ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
      <div class="todo-meta">创建于: ${createdDate}</div>
    </div>
    <div class="todo-actions">
      <button class="icon-btn edit-btn" onclick="openEditModal(${todo.id})" title="编辑">
        ✏️
      </button>
      <button class="icon-btn delete-btn" onclick="deleteTodo(${todo.id})" title="删除">
        🗑️
      </button>
    </div>
  `;

  return div;
}

// 更新统计信息
function updateStats() {
  const total = todos.length;
  const active = todos.filter(t => !t.completed).length;
  const completed = todos.filter(t => t.completed).length;

  document.getElementById('totalCount').textContent = total;
  document.getElementById('activeCount').textContent = active;
  document.getElementById('completedCount').textContent = completed;
}

// 添加 Todo
async function handleAddTodo(e) {
  e.preventDefault();

  const title = todoTitle.value.trim();
  const description = todoDescription.value.trim();

  if (!title) {
    showToast('请输入任务标题', 'error');
    return;
  }

  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        description,
        completed: false
      })
    });

    const result = await response.json();

    if (result.success) {
      todos.push(result.data);
      renderTodos();
      addTodoForm.reset();
      showToast('✅ 任务添加成功', 'success');
    } else {
      showToast('添加失败：' + result.message, 'error');
    }
  } catch (error) {
    console.error('添加 Todo 失败:', error);
    showToast('网络错误，请稍后重试', 'error');
  }
}

// 切换 Todo 完成状态
async function toggleTodoStatus(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        completed: !todo.completed
      })
    });

    const result = await response.json();

    if (result.success) {
      const index = todos.findIndex(t => t.id === id);
      todos[index] = result.data;
      renderTodos();
      showToast(result.data.completed ? '✅ 任务已完成' : '📝 任务标记为未完成', 'success');
    } else {
      showToast('更新失败：' + result.message, 'error');
      // 恢复复选框状态
      renderTodos();
    }
  } catch (error) {
    console.error('更新 Todo 状态失败:', error);
    showToast('网络错误，请稍后重试', 'error');
    renderTodos();
  }
}

// 打开编辑模态框
function openEditModal(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  document.getElementById('editTodoId').value = todo.id;
  document.getElementById('editTodoTitle').value = todo.title;
  document.getElementById('editTodoDescription').value = todo.description || '';
  document.getElementById('editTodoCompleted').checked = todo.completed;

  editModal.classList.add('active');
}

// 关闭编辑模态框
function closeEditModal() {
  editModal.classList.remove('active');
  editTodoForm.reset();
}

// 处理编辑 Todo
async function handleEditTodo(e) {
  e.preventDefault();

  const id = parseInt(document.getElementById('editTodoId').value);
  const title = document.getElementById('editTodoTitle').value.trim();
  const description = document.getElementById('editTodoDescription').value.trim();
  const completed = document.getElementById('editTodoCompleted').checked;

  if (!title) {
    showToast('请输入任务标题', 'error');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        description,
        completed
      })
    });

    const result = await response.json();

    if (result.success) {
      const index = todos.findIndex(t => t.id === id);
      todos[index] = result.data;
      renderTodos();
      closeEditModal();
      showToast('✅ 任务更新成功', 'success');
    } else {
      showToast('更新失败：' + result.message, 'error');
    }
  } catch (error) {
    console.error('更新 Todo 失败:', error);
    showToast('网络错误，请稍后重试', 'error');
  }
}

// 删除 Todo
async function deleteTodo(id) {
  if (!confirm('确定要删除这个任务吗？')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (result.success) {
      todos = todos.filter(t => t.id !== id);
      renderTodos();
      showToast('🗑️ 任务已删除', 'success');
    } else {
      showToast('删除失败：' + result.message, 'error');
    }
  } catch (error) {
    console.error('删除 Todo 失败:', error);
    showToast('网络错误，请稍后重试', 'error');
  }
}

// 显示 Toast 通知
function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// HTML 转义（防止 XSS）
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 暴露给 HTML 的全局函数
window.toggleTodoStatus = toggleTodoStatus;
window.openEditModal = openEditModal;
window.deleteTodo = deleteTodo;

