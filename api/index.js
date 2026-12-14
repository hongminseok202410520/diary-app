require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Diary = require('../models/Diary');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

// 1. 일기 리스트 조회 (Read)
app.get('/api/diaries', async (req, res) => {
  try {
    await connectDB();
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.status(200).json(diaries);
  } catch (err) {
    res.status(500).json({ message: '일기 목록 조회 실패', error: err.message });
  }
});

// 2. 일기 쓰기 (Create)
app.post('/api/diaries', async (req, res) => {
  try {
    await connectDB();
    const { title, content, mood } = req.body;
    const created = await Diary.create({ title, content, mood });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: '일기 저장 실패', error: err.message });
  }
});

// 3. 일기 수정하기 (Update)
app.put('/api/diaries/:id', async (req, res) => {
  try {
    await connectDB();
    const { title, content, mood } = req.body;
    const updated = await Diary.findByIdAndUpdate(
      req.params.id,
      { title, content, mood },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: '일기 수정 실패', error: err.message });
  }
});

// 4. 일기 삭제하기 (Delete)
app.delete('/api/diaries/:id', async (req, res) => {
  try {
    await connectDB();
    const deleted = await Diary.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.status(200).json({ message: '삭제 완료', id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: '일기 삭제 실패', error: err.message });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;