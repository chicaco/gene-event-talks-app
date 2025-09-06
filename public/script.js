document.addEventListener('DOMContentLoaded', () => {
  const scheduleContainer = document.getElementById('schedule-container');
  const searchInput = document.getElementById('category-search');

  let allScheduleItems = [];

  // APIからスケジュールデータを取得
  fetch('/api/schedule')
    .then(response => response.json())
    .then(data => {
      allScheduleItems = data;
      renderSchedule(allScheduleItems);
    })
    .catch(error => {
      console.error('Error fetching schedule:', error);
      scheduleContainer.innerHTML = '<p>スケジュールの読み込みに失敗しました。</p>';
    });

  // スケジュールを描画する関数
  function renderSchedule(scheduleData) {
    scheduleContainer.innerHTML = ''; // コンテナをクリア

    scheduleData.forEach(item => {
      const itemElement = document.createElement('div');
      itemElement.classList.add('schedule-item');

      if (item.isTalk) {
        itemElement.innerHTML = `
          <div class="time-info">
            <span>${item.startTime}</span>
            <span>-</span>
            <span>${item.endTime}</span>
          </div>
          <div class="details">
            <h2>${item.title}</h2>
            <p class="speakers">講演者: ${item.speakers.join(', ')}</p>
            <div class="categories">
              ${item.categories.map(cat => `<span class="category-tag">${cat}</span>`).join('')}
            </div>
            <p class="description">${item.description}</p>
          </div>
        `;
        // データセットにカテゴリを保存
        itemElement.dataset.categories = item.categories.join(',').toLowerCase();
      } else {
        // 休憩時間のスタイル
        itemElement.classList.add('break-item');
        itemElement.innerHTML = `
          <div class="time-info">
            <span>${item.startTime}</span>
            <span>-</span>
            <span>${item.endTime}</span>
          </div>
          <div class="details">
            <h2>${item.title}</h2>
          </div>
        `;
      }
      scheduleContainer.appendChild(itemElement);
    });
  }

  // 検索機能
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    const talkItems = scheduleContainer.querySelectorAll('.schedule-item:not(.break-item)');

    talkItems.forEach(item => {
      const categories = item.dataset.categories;
      if (categories.includes(searchTerm)) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  });
});