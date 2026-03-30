import { UI } from './ui.js';

export class Auth {
    static register(name, email, password, confirmPassword) {
        if (!name || !email || !password) {
            UI.showToast("All fields are required!", "error");
            return false;
        }
        if (password !== confirmPassword) {
            UI.showToast("Passwords do not match!", "error");
            return false;
        }

        const userValidator = {
            set(target, prop, value) {
                if (prop === 'name' && value.trim().length < 3) throw new Error("Name must be at least 3 characters.");
                if (prop === 'password' && value.length < 6) throw new Error("Password must be at least 6 characters.");
                target[prop] = value;
                return true;
            }
        };

        try {
            const user = new Proxy({}, userValidator);
            user.name = name;
            user.email = email;
            user.password = password;

            localStorage.setItem('proshop_db_user', JSON.stringify(user));
            UI.showToast("Registration successful! Please login.");
            return true;
        } catch (error) {
            UI.showToast(error.message, "error");
            return false;
        }
    }

    static login(email, password) {
        const storedUser = JSON.parse(localStorage.getItem('proshop_db_user'));
        
        if (storedUser && storedUser.email === email && storedUser.password === password) {
            sessionStorage.setItem('proshop_session', JSON.stringify(storedUser));
            UI.showToast(`Welcome back, ${storedUser.name}!`);
            return storedUser;
        } else {
            UI.showToast("Invalid credentials or user not found!", "error");
            return null;
        }
    }

    static logout() {
        sessionStorage.removeItem('proshop_session');
        UI.showToast("Logged out successfully");
    }

    static getCurrentUser() {
        return JSON.parse(sessionStorage.getItem('proshop_session'));
    }
}