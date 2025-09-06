const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// 静的ファイルを提供
app.use(express.static('public'));

// スケジュールAPI
app.get('/api/schedule', (req, res) => {
  fs.readFile(path.join(__dirname, 'talks.json'), 'utf8', (err, data) => {
    if (err) {
      console.error("Error reading talks.json:", err);
      return res.status(500).send('Error reading talk data.');
    }

    const talks = JSON.parse(data);
    const schedule = [];
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // イベント開始時刻: 午前10:00

    talks.forEach((talk, index) => {
      const startTime = new Date(currentTime);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 講演は1時間

      schedule.push({
        ...talk,
        startTime: startTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
        endTime: endTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
        isTalk: true
      });

      // 3番目の講演の後に昼休み
      if (index === 2) {
        const lunchStartTime = new Date(endTime);
        const lunchEndTime = new Date(lunchStartTime.getTime() + 60 * 60 * 1000); // 昼休みは1時間
        schedule.push({
          title: "昼休み",
          startTime: lunchStartTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
          endTime: lunchEndTime.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
          isTalk: false
        });
        currentTime = lunchEndTime;
      } else if (index < talks.length - 1) {
        // 最後の講演以外は10分の休憩
        currentTime = new Date(endTime.getTime() + 10 * 60 * 1000);
      }
    });

    res.json(schedule);
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});