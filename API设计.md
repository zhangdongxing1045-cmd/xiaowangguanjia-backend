# 小汪管家 - 后端API设计

## 1. 技术栈

- **语言**: Node.js 18+
- **框架**: Express
- **数据库**: MongoDB (Atlas)
- **认证**: JWT
- **部署**: Vercel

## 2. API设计

### 2.1 认证相关

| API路径 | 方法 | 功能 | 请求体 (JSON) | 响应 |
|---------|------|------|---------------|------|
| `/api/auth/register` | POST | 注册新用户 | `{"phone": "13800138000", "password": "123456", "nickname": "张三"}` | `{"success": true, "token": "...", "user": {"phone": "13800138000", "nickname": "张三"}}` |
| `/api/auth/login` | POST | 用户登录 | `{"phone": "13800138000", "password": "123456"}` | `{"success": true, "token": "...", "user": {"phone": "13800138000", "nickname": "张三"}}` |
| `/api/auth/me` | GET | 获取当前用户信息 | N/A | `{"success": true, "user": {"phone": "13800138000", "nickname": "张三"}}` |

### 2.2 用户数据相关

| API路径 | 方法 | 功能 | 请求体 (JSON) | 响应 |
|---------|------|------|---------------|------|
| `/api/user/data` | GET | 获取用户数据 | N/A | `{"success": true, "data": {...}}` |
| `/api/user/data` | POST | 保存用户数据 | `{"pets": [...], "currentPet": {...}, ...}` | `{"success": true}` |

## 3. 数据结构

### 3.1 用户表 (users)

```javascript
{
  _id: ObjectId,
  phone: String,           // 手机号
  password: String,        // 密码（加密存储）
  nickname: String,        // 昵称
  createTime: Date,        // 创建时间
  lastLogin: Date          // 最后登录时间
}
```

### 3.2 用户数据表 (user_data)

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // 关联用户ID
  pets: Array,             // 宠物列表
  currentPet: Object,      // 当前宠物
  walkRecords: Array,      // 遛狗记录
  feedRecords: Array,      // 喂食记录
  poopRecords: Array,      // 排便记录
  weightRecords: Array,    // 体重记录
  vaccineRecords: Array,   // 疫苗记录
  dewormingRecords: Array, // 驱虫记录
  activeWalk: Object,      // 进行中的遛狗
  updatedAt: Date          // 更新时间
}
```

## 4. 认证流程

1. 前端调用 `/api/auth/login` 获取JWT token
2. 后端返回token和用户信息
3. 前端将token存储在localStorage
4. 后续请求在请求头中携带 `Authorization: Bearer <token>`
5. 后端验证token有效性

## 5. 部署计划

1. 创建Node.js项目
2. 实现API接口
3. 配置MongoDB Atlas
4. 部署到Vercel
5. 更新前端代码连接后端

## 6. 安全性

- 密码使用bcrypt加密
- JWT token设置过期时间
- CORS配置
- 输入验证
- 错误处理