// Dashboard Page JS

document.addEventListener('DOMContentLoaded', function () {

    // Animate stats counter
    const statNums = document.querySelectorAll('.stat-num-db');
    statNums.forEach(el => {
        const target = el.textContent;
        const num = parseInt(target.replace(/\D/g, ''));
        if (!isNaN(num) && num > 0) {
            let current = 0;
            const step = Math.ceil(num / 30);
            const suffix = target.replace(/[\d,]/g, '');
            const timer = setInterval(() => {
                current = Math.min(current + step, num);
                el.textContent = current.toLocaleString() + suffix;
                if (current >= num) clearInterval(timer);
            }, 30);
        }
    });

    // Floating button show on scroll
    const floatingBtn = document.getElementById('floatingChatBtn');
    if (floatingBtn) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 200) {
                floatingBtn.style.display = 'flex';
            }
        });
    }

    // Animate department table rows
    const tableRows = document.querySelectorAll('.dept-table tbody tr');
    tableRows.forEach((row, idx) => {
        row.style.opacity = '0';
        row.style.transform = 'translateX(-20px)';
        setTimeout(() => {
            row.style.transition = 'all 0.4s ease';
            row.style.opacity = '1';
            row.style.transform = 'translateX(0)';
        }, 200 + idx * 80);
    });
});
