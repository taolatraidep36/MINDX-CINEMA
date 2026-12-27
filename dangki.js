
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const form = document.getElementById("registerForm");

form?.addEventListener("submit", async e => {

    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');

    const name = document.getElementById("name").value.trim();

    const username = document.getElementById("username").value.trim().toLowerCase();

    const phone = document.getElementById("phone").value.trim();

    const email = document.getElementById("email").value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    const confirm = document.getElementById("confirmPassword").value;

    if (!name || !username || !phone || !email) {
        return alert("Vui lòng nhập đầy đủ thông tin.");
    }

    if (!/^[a-z0-9_.]{4,20}$/.test(username)) {
        return alert("Tên đăng nhập gồm 4–20 ký tự chữ thường, số, dấu _ hoặc .");
    }

    if (!/^0\d{9,10}$/.test(phone)) {
        return alert("Số điện thoại chưa đúng định dạng.");
    }

    if (password.length < 6) {
        return alert("Mật khẩu cần ít nhất 6 ký tự.");
    }

    if (password !== confirm) {
        return alert("Mật khẩu xác nhận không khớp.");
    }

    btn.disabled = true;

    try {

        const cred = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(cred.user, {
            displayName: name
        });

        await setDoc(
            doc(db, "users", cred.user.uid),
            {
                uid: cred.user.uid,
                name: name,
                username: username,
                phone: phone,
                email: email,

                accountType: "Trả trước",

                balance: 0,

                dataPlan: "Chưa đăng ký",

                dataUsed: 0,

                dataTotal: 0,

                dataExpiry: "---",

                points: 0,

                tier: "Hạng Thành Viên",

                createdAt: serverTimestamp()
            }
        );

        alert("Tạo tài khoản thành công!");

        location.href = "./trangchu.html";

    } catch (err) {

        console.error("Firebase register:", err);

        const errors = {
            "auth/email-already-in-use":
                "Email này đã được đăng ký.",

            "auth/invalid-email":
                "Email không hợp lệ.",

            "auth/weak-password":
                "Mật khẩu quá yếu, hãy dùng ít nhất 6 ký tự.",

            "auth/network-request-failed":
                "Không có kết nối mạng."
        };

        alert(
            errors[err.code] ||
            "Đăng ký thất bại: " + err.message
        );

    } finally {

        btn.disabled = false;

    }

});




