// ハンバーガーメニューの開閉
const hamburger = document.querySelector('.hambuger');
const navi = document.querySelector('.navi');

if (hamburger && navi) {
    hamburger.addEventListener('click', () => {
        navi.classList.toggle('open');
    });
}

// 試験日までのカウントダウン（夏の取り組みページ）
// data-exam-date="YYYY-MM-DD" が付いた要素に「あと◯日」を表示する
const countdowns = document.querySelectorAll('[data-exam-date]');

countdowns.forEach((el) => {
    const examDate = new Date(el.dataset.examDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.round((examDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
        el.textContent = 'あと' + diffDays + '日';
    } else if (diffDays === 0) {
        el.textContent = '本日受験';
    } else {
        el.textContent = '受験済み';
    }
});

// 実績の解除数を数えて「4 / 6 解除」のように表示する
const achievementCount = document.querySelector('.achievement-unlocked-count');

if (achievementCount) {
    const total = document.querySelectorAll('.achievement').length;
    const unlocked = document.querySelectorAll('.achievement.is-unlocked').length;
    achievementCount.textContent = unlocked + ' / ' + total + ' 解除';
}

// 今いるページのナビに印を付ける（▶カーソルを表示するため）
const currentFile = location.pathname.split('/').pop() || 'index.html';

document.querySelectorAll('#header .navi .menu a').forEach((link) => {
    if (link.getAttribute('href') === currentFile) {
        link.classList.add('is-current');
        link.setAttribute('aria-current', 'page');
    }
});
