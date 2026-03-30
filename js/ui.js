export class UI {
    static switchView(viewId) {
        document.querySelectorAll('.view-section').forEach(section => section.classList.add('hidden'));
        document.getElementById(viewId).classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    static showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'error' : ''}`;
        toast.innerText = message;
        
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 50);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    static updateNavbar(user) {
        const navbar = document.getElementById('main-navbar');
        const footer = document.getElementById('main-footer');
        if (user) {
            navbar.classList.remove('hidden');
            footer.classList.remove('hidden');
            document.getElementById('nav-username').innerText = `Hello, ${user.name}`;
        } else {
            navbar.classList.add('hidden');
            footer.classList.add('hidden');
        }
    }
}