const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://admin:admin123@cluster0.lh6f2.mongodb.net/xiaowangguanjia?retryWrites=true&w=majority';
const JWT_SECRET = process.env.JWT_SECRET || 'xiaowangguanjia_secret';

// 中间件
app.use(cors());
app.use(express.json());

// 连接MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// 数据模型
const UserSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  nickname: {
    type: String,
    required: true
  },
  createTime: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  }
});

const UserDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pets: {
    type: Array,
    default: []
  },
  currentPet: {
    type: Object,
    default: null
  },
  walkRecords: {
    type: Array,
    default: []
  },
  feedRecords: {
    type: Array,
    default: []
  },
  poopRecords: {
    type: Array,
    default: []
  },
  weightRecords: {
    type: Array,
    default: []
  },
  vaccineRecords: {
    type: Array,
    default: []
  },
  dewormingRecords: {
    type: Array,
    default: []
  },
  activeWalk: {
    type: Object,
    default: null
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', UserSchema);
const UserData = mongoose.model('UserData', UserDataSchema);

// 认证中间件
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// API路由

// 注册
app.post('/api/auth/register', async (req, res) => {
  try {
    const { phone, password, nickname } = req.body;
    
    // 检查手机号是否已存在
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: '该手机号已注册' });
    }
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 创建新用户
    const newUser = new User({
      phone,
      password: hashedPassword,
      nickname
    });
    
    await newUser.save();
    
    // 创建用户数据记录
    const newUserData = new UserData({
      userId: newUser._id
    });
    await newUserData.save();
    
    // 生成token
    const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ success: true, token, user: { phone: newUser.phone, nickname: newUser.nickname } });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 登录
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    // 查找用户
    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({ success: false, message: '手机号或密码错误' });
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, message: '手机号或密码错误' });
    }
    
    // 更新最后登录时间
    user.lastLogin = new Date();
    await user.save();
    
    // 生成token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ success: true, token, user: { phone: user.phone, nickname: user.nickname } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取当前用户信息
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }
    
    res.json({ success: true, user: { phone: user.phone, nickname: user.nickname } });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取用户数据
app.get('/api/user/data', authMiddleware, async (req, res) => {
  try {
    const userData = await UserData.findOne({ userId: req.userId });
    if (!userData) {
      return res.json({ success: true, data: {} });
    }
    
    res.json({ success: true, data: userData });
  } catch (error) {
    console.error('Get user data error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 保存用户数据
app.post('/api/user/data', authMiddleware, async (req, res) => {
  try {
    const { pets, currentPet, walkRecords, feedRecords, poopRecords, weightRecords, vaccineRecords, dewormingRecords, activeWalk } = req.body;
    
    let userData = await UserData.findOne({ userId: req.userId });
    if (!userData) {
      userData = new UserData({ userId: req.userId });
    }
    
    // 更新数据
    userData.pets = pets || [];
    userData.currentPet = currentPet || null;
    userData.walkRecords = walkRecords || [];
    userData.feedRecords = feedRecords || [];
    userData.poopRecords = poopRecords || [];
    userData.weightRecords = weightRecords || [];
    userData.vaccineRecords = vaccineRecords || [];
    userData.dewormingRecords = dewormingRecords || [];
    userData.activeWalk = activeWalk || null;
    userData.updatedAt = new Date();
    
    await userData.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Save user data error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});