const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// 中间件
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务 - 提供前端页面
app.use(express.static(path.join(__dirname, 'public')));

// 内存数据存储（实际项目中应使用数据库）
let todos = [];
let nextId = 1;

// 1. 新建 Todo
// POST /api/todos
// Body: { "title": "任务标题", "description": "任务描述", "completed": false }
app.post('/api/todos', (req, res) => {
  try {
    const { title, description, completed = false } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: '标题不能为空'
      });
    }

    const newTodo = {
      id: nextId++,
      title,
      description: description || '',
      completed,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    todos.push(newTodo);

    res.status(201).json({
      success: true,
      message: '创建成功',
      data: newTodo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
});

// 2. 更新 Todo
// PUT /api/todos/:id
// Body: { "title": "新标题", "description": "新描述", "completed": true }
app.put('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, completed } = req.body;

    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Todo 不存在'
      });
    }

    // 更新字段
    if (title !== undefined) todos[todoIndex].title = title;
    if (description !== undefined) todos[todoIndex].description = description;
    if (completed !== undefined) todos[todoIndex].completed = completed;
    todos[todoIndex].updatedAt = new Date().toISOString();

    res.json({
      success: true,
      message: '更新成功',
      data: todos[todoIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
});

// 3. 删除 Todo
// DELETE /api/todos/:id
app.delete('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Todo 不存在'
      });
    }

    const deletedTodo = todos.splice(todoIndex, 1)[0];

    res.json({
      success: true,
      message: '删除成功',
      data: deletedTodo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
});

// 4. 查询 Todo
// GET /api/todos - 获取所有 todos
// GET /api/todos/:id - 获取单个 todo
// GET /api/todos?completed=true - 根据完成状态过滤

app.get('/api/todos/:id?', (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.query;

    // 查询单个 todo
    if (id) {
      const todoId = parseInt(id);
      const todo = todos.find(t => t.id === todoId);

      if (!todo) {
        return res.status(404).json({
          success: false,
          message: 'Todo 不存在'
        });
      }

      return res.json({
        success: true,
        data: todo
      });
    }

    // 查询所有 todos，支持过滤
    let filteredTodos = todos;

    if (completed !== undefined) {
      const isCompleted = completed === 'true';
      filteredTodos = todos.filter(t => t.completed === isCompleted);
    }

    res.json({
      success: true,
      count: filteredTodos.length,
      data: filteredTodos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: error.message
    });
  }
});

// API 信息路由
app.get('/api', (req, res) => {
  res.json({
    message: '欢迎使用 Todo API Server',
    endpoints: {
      '创建Todo': 'POST /api/todos',
      '更新Todo': 'PUT /api/todos/:id',
      '删除Todo': 'DELETE /api/todos/:id',
      '查询所有Todo': 'GET /api/todos',
      '查询单个Todo': 'GET /api/todos/:id',
      '按状态过滤': 'GET /api/todos?completed=true/false'
    }
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`✅ Todo Server 运行在 http://localhost:${PORT}`);
  console.log(`📝 Web 界面: http://localhost:${PORT}`);
  console.log(`📡 API 文档: http://localhost:${PORT}/api`);
});

module.exports = app;

