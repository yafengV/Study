# Todo Server

一个基于 Node.js + Express 的简单 Todo 业务服务器，带有现代化 Web UI 界面。

## 功能特性

- ✅ 创建 Todo
- ✅ 更新 Todo
- ✅ 删除 Todo
- ✅ 查询 Todo（支持单个查询和列表查询）
- ✅ 按完成状态过滤
- ✅ 现代化 Web UI 界面
- ✅ 实时交互，无需刷新页面
- ✅ 响应式设计，支持移动端

## 安装依赖

```bash
npm install
```

## 启动服务器

```bash
# 普通启动
npm start

# 开发模式（热重载）
npm run dev
```

服务器将运行在 `http://localhost:3000`

## 使用方式

### 方式一：Web UI 界面（推荐）

直接在浏览器中打开 `http://localhost:3000`，即可使用可视化界面进行操作：

- ✨ 添加新任务：填写标题和描述，点击"添加任务"
- ✅ 完成任务：点击任务前的复选框
- ✏️ 编辑任务：点击编辑按钮修改任务信息
- 🗑️ 删除任务：点击删除按钮（需确认）
- 🔍 筛选任务：使用"全部/待完成/已完成"按钮筛选
- 📊 实时统计：查看任务总数、待完成和已完成数量

### 方式二：API 接口

## API 接口文档

### 1. 创建 Todo

**请求：**
```
POST /api/todos
Content-Type: application/json

{
  "title": "学习 Node.js",
  "description": "完成 Todo Server 项目",
  "completed": false
}
```

**响应：**
```json
{
  "success": true,
  "message": "创建成功",
  "data": {
    "id": 1,
    "title": "学习 Node.js",
    "description": "完成 Todo Server 项目",
    "completed": false,
    "createdAt": "2026-01-17T10:00:00.000Z",
    "updatedAt": "2026-01-17T10:00:00.000Z"
  }
}
```

### 2. 更新 Todo

**请求：**
```
PUT /api/todos/:id
Content-Type: application/json

{
  "title": "学习 Node.js（已更新）",
  "completed": true
}
```

**响应：**
```json
{
  "success": true,
  "message": "更新成功",
  "data": {
    "id": 1,
    "title": "学习 Node.js（已更新）",
    "description": "完成 Todo Server 项目",
    "completed": true,
    "createdAt": "2026-01-17T10:00:00.000Z",
    "updatedAt": "2026-01-17T10:05:00.000Z"
  }
}
```

### 3. 删除 Todo

**请求：**
```
DELETE /api/todos/:id
```

**响应：**
```json
{
  "success": true,
  "message": "删除成功",
  "data": {
    "id": 1,
    "title": "学习 Node.js",
    "description": "完成 Todo Server 项目",
    "completed": true,
    "createdAt": "2026-01-17T10:00:00.000Z",
    "updatedAt": "2026-01-17T10:05:00.000Z"
  }
}
```

### 4. 查询 Todo

#### 4.1 查询所有 Todo

**请求：**
```
GET /api/todos
```

**响应：**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "学习 Node.js",
      "description": "完成 Todo Server 项目",
      "completed": false,
      "createdAt": "2026-01-17T10:00:00.000Z",
      "updatedAt": "2026-01-17T10:00:00.000Z"
    },
    {
      "id": 2,
      "title": "学习 Express",
      "description": "掌握 Express 框架",
      "completed": true,
      "createdAt": "2026-01-17T10:01:00.000Z",
      "updatedAt": "2026-01-17T10:01:00.000Z"
    }
  ]
}
```

#### 4.2 查询单个 Todo

**请求：**
```
GET /api/todos/:id
```

**响应：**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "学习 Node.js",
    "description": "完成 Todo Server 项目",
    "completed": false,
    "createdAt": "2026-01-17T10:00:00.000Z",
    "updatedAt": "2026-01-17T10:00:00.000Z"
  }
}
```

#### 4.3 按完成状态过滤

**请求：**
```
GET /api/todos?completed=true
```

**响应：**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 2,
      "title": "学习 Express",
      "description": "掌握 Express 框架",
      "completed": true,
      "createdAt": "2026-01-17T10:01:00.000Z",
      "updatedAt": "2026-01-17T10:01:00.000Z"
    }
  ]
}
```

## 测试示例

使用 curl 命令测试 API：

```bash
# 1. 创建 Todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"学习Node.js","description":"完成项目","completed":false}'

# 2. 查询所有 Todo
curl http://localhost:3000/api/todos

# 3. 查询单个 Todo
curl http://localhost:3000/api/todos/1

# 4. 更新 Todo
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# 5. 删除 Todo
curl -X DELETE http://localhost:3000/api/todos/1

# 6. 按状态过滤
curl http://localhost:3000/api/todos?completed=true
```

## 技术栈

- Node.js
- Express.js
- Body-parser

## 注意事项

⚠️ 本项目使用内存存储数据，服务器重启后数据会丢失。生产环境建议使用数据库（如 MongoDB、MySQL 等）。

## 后续改进建议

- [ ] 集成数据库（MongoDB/MySQL）
- [ ] 添加数据验证（如使用 Joi）
- [ ] 添加身份认证和授权
- [ ] 添加日志记录
- [ ] 添加单元测试
- [ ] 添加分页功能
- [ ] 添加搜索功能

