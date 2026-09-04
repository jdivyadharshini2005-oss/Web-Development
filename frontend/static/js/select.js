// College Selection Page JS

function selectCollege(collegeId) {
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.classList.add('active');
    }
    setTimeout(() => {
        window.location.href = `/college/${collegeId}`;
    }, 300);
}

document.addEventListener('DOMContentLoaded', function () {
    // Animate cards on load
    const cards = document.querySelectorAll('.college-card');
    cards.forEach((card, idx) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 + idx * 120);
    });
});
