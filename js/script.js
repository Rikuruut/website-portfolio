// スマホ用メニューの開閉
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

if (navToggle && siteNav) {
    const setOpen = (open) => {
        navToggle.setAttribute('aria-expanded', String(open));
        siteNav.classList.toggle('is-open', open);
    };

    navToggle.addEventListener('click', () => {
        setOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    // メニュー内のリンクを押したら閉じる（ページ内リンク用）
    siteNav.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            navToggle.focus();
        }
    });
}

// 今いるページのナビに印を付ける（<body data-page="..."> と <a data-nav="..."> を対応させる）
const currentPage = document.body.dataset.page;

if (currentPage) {
    document.querySelectorAll('[data-nav]').forEach((link) => {
        if (link.dataset.nav === currentPage) {
            link.setAttribute('aria-current', 'page');
        }
    });
}

// 開発ログをプロジェクトで絞り込む（log.html）
const filterButtons = document.querySelectorAll('[data-filter]');
const logEntries = document.querySelectorAll('[data-project]');
const emptyMessage = document.querySelector('.log-empty');

const applyFilter = (project) => {
    let shown = 0;

    logEntries.forEach((entry) => {
        const match = project === 'all' || entry.dataset.project === project;
        entry.hidden = !match;
        if (match) shown++;
    });

    filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === project));
    });

    if (emptyMessage) emptyMessage.hidden = shown > 0;
};

if (filterButtons.length > 0) {
    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            applyFilter(button.dataset.filter);
            history.replaceState(null, '', button.dataset.filter === 'all' ? location.pathname : '?project=' + button.dataset.filter);
        });
    });

    // 作品ページから log.html?project=ranbit のように来たら、最初から絞り込んでおく
    const initial = new URLSearchParams(location.search).get('project');
    const known = Array.from(filterButtons).some((button) => button.dataset.filter === initial);
    applyFilter(known ? initial : 'all');
}

// 「印刷・PDFで保存」ボタン
document.querySelectorAll('[data-print]').forEach((button) => {
    button.addEventListener('click', () => window.print());
});
