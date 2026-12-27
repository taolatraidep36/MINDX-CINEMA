
import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const form = document.getElementById("loginForm");

const message = document.getElementById("loginMessage");

form?.addEventListener("submit", async e => {

    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    btn.disabled = true;

    if (message) {
        message.textContent = "Đang xác thực...";
    }

    try {

        const remember = document.getElementById("rememberMe").checked;

        const persistence = remember
            ? browserLocalPersistence
            : browserSessionPersistence;

        await setPersistence(auth, persistence);

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        location.href = "./trangchu.html";

    } catch (err) {

        console.error("Firebase login:", err);

        const errors = {
            "auth/invalid-credential":
                "Email hoặc mật khẩu không chính xác.",

            "auth/user-not-found":
                "Không tìm thấy tài khoản.",

            "auth/wrong-password":
                "Mật khẩu không chính xác.",

            "auth/invalid-email":
                "Email không hợp lệ.",

            "auth/too-many-requests":
                "Bạn thử quá nhiều lần. Hãy đợi rồi thử lại.",

            "auth/network-request-failed":
                "Không có kết nối mạng. Hãy kiểm tra Internet."
        };

        if (message) {
            message.textContent =
                errors[err.code] ||
                "Đăng nhập thất bại: " + err.message;
        }

    } finally {

        btn.disabled = false;

    }

});
