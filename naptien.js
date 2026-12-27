
import { auth, db } from "../firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    doc,
    getDoc,
    runTransaction
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const $ = id => document.getElementById(id);

const money = n =>
    Number(n || 0).toLocaleString("vi-VN") + "đ";

let currentUser = null;
let loading = true;

function render() {
    $("currentBalance").textContent =
        money(currentUser?.balance);

    $("currentPoints").textContent =
        `${Number(currentUser?.points || 0).toLocaleString("vi-VN")} điểm`;
}

document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        $("amountInput").value = btn.dataset.amount;
    });
});


onAuthStateChanged(auth, async fbUser => {

    if (!fbUser) {
        currentUser = null;
        loading = false;

        alert("Bạn cần đăng nhập trước!");
        location.href = "./dangnhap.html";
        return;
    }

    try {
        const userRef = doc(db, "users", fbUser.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
            throw new Error("Không tìm thấy dữ liệu tài khoản trong Firestore.");
        }

        const data = snap.data();

        currentUser = {
            uid: fbUser.uid,
            balance: Number(data.balance) || 0,
            points: Number(data.points) || 0
        };

        loading = false;
        render();

    } catch (error) {
        console.error("Lỗi tải tài khoản:", error);
        alert("Không tải được tài khoản: " + error.message);
    }
});

$("topUpForm").addEventListener("submit", async e => {
    e.preventDefault();

    if (loading) {
        alert("Đang tải tài khoản, vui lòng đợi!");
        return;
    }

    if (!currentUser) {
        alert("Bạn chưa đăng nhập!");
        location.href = "./dangnhap.html";
        return;
    }

    const amount = Number($("amountInput").value);

    if (
        !Number.isSafeInteger(amount) ||
        amount < 1000 ||
        amount % 1000 !== 0
    ) {
        alert("Số tiền phải từ 1.000đ và chia hết cho 1.000!");
        return;
    }

    if (!confirm(
        `Xác nhận cộng ${money(amount)} vào số dư thử nghiệm?`
    )) return;

    const button = $("confirmTopUpBtn");
    button.disabled = true;

    try {
        const userRef = doc(db, "users", currentUser.uid);

        const result = await runTransaction(db, async transaction => {
            const snap = await transaction.get(userRef);

            if (!snap.exists()) {
                throw new Error("Tài khoản không tồn tại trong Firestore.");
            }

            const data = snap.data();

            const balance = (Number(data.balance) || 0) + amount;
            const points = (Number(data.points) || 0) + amount / 1000;

            transaction.update(userRef, {
                balance,
                points
            });

            return { balance, points };
        });

        currentUser.balance = result.balance;
        currentUser.points = result.points;

        render();

        alert("Nạp tiền mô phỏng thành công!");

        location.href = "./trangchu.html";

    } catch (error) {
        console.error("Lỗi nạp tiền:", error);
        alert("Nạp tiền thất bại: " + error.message);

    } finally {
        button.disabled = false;
    }
});



