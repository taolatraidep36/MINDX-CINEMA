
import {
    observeUser,
    updateUser,
    logoutUser
} from "./user.js";

let currentUser = null;

const $ = id => document.getElementById(id);

const money = n =>
    Number(n || 0).toLocaleString("vi-VN") + "đ";

const show = (id, value) => {
    if ($(id)) {
        $(id).textContent = value;
    }
};

function render(user) {

    if (!user) {

        show("userName", "Bạn chưa đăng nhập");
        show("userPhone", "Đăng nhập để quản lý thuê bao");
        show("userBalance", "0đ");
        show("dataPlan", "Chưa đăng ký");
        show("dataUsage", "0 / 0 GB");
        show("dataExpiry", "Hạn dùng: ---");
        show("giftTier", "Viettel++ · Thành viên");
        show("giftPoints", "0 điểm khả dụng");

        if ($("dataProgressBar")) {
            $("dataProgressBar").style.width = "0%";
        }

        return;
    }

    show("userName", `Xin chào, ${user.name}`);

    show("userPhone", user.phone || user.email);

    show("userBalance", money(user.balance));

    show("dataPlan", user.dataPlan);

    show(
        "dataUsage",
        `${user.dataUsed} / ${user.dataTotal} GB`
    );

    show(
        "dataExpiry",
        `Hạn dùng: ${user.dataExpiry}`
    );

    show("giftTier", `Viettel++ · ${user.tier}`);

    show(
        "giftPoints",
        `${user.points.toLocaleString("vi-VN")} điểm khả dụng`
    );

    if ($("dataProgressBar")) {

        const percent = user.dataTotal
            ? Math.min(100, user.dataUsed / user.dataTotal * 100)
            : 0;

        $("dataProgressBar").style.width = percent + "%";

    }

}

observeUser(user => {

    currentUser = user;

    render(user);

});

$("topUpBtn")?.addEventListener("click", () => {

    location.href = currentUser
        ? "./naptien.html"
        : "./dangnhap.html";

});

$("accountNav")?.addEventListener("click", async () => {

    if (!currentUser) {
        return location.href = "./dangnhap.html";
    }

    if (confirm(
        `Tài khoản: ${currentUser.name}\nEmail: ${currentUser.email}\n\nBạn muốn đăng xuất?`
    )) {

        try {

            await logoutUser();

        } catch (e) {

            console.error(e);

            alert("Đăng xuất chưa thành công.");

        }

    }

});

$("notificationBtn")?.addEventListener("click", () => {

    alert("Bạn hiện chưa có thông báo mới.");

});

$("historyBtn")?.addEventListener("click", () => {

    alert("Lịch sử giao dịch sẽ được bổ sung khi kết nối dữ liệu giao dịch.");

});

$("giftBtn")?.addEventListener("click", () => {

    alert(
        `Bạn đang có ${Number(currentUser?.points || 0).toLocaleString("vi-VN")} điểm Viettel++. Chức năng đổi quà đang ở chế độ mô phỏng.`
    );

});

$("packageSearch")?.addEventListener("input", e => {

    const key = e.target.value.trim().toLowerCase();

    document.querySelectorAll(".package").forEach(card => {

        card.hidden = !card.textContent.toLowerCase().includes(key);

    });

});

$("buy135")?.addEventListener("click", () => {

    buyPlan("5G135", 135000, 4);

});

$("buy180")?.addEventListener("click", () => {

    buyPlan("5G180B", 180000, 6);

});

async function buyPlan(name, price, daily) {

    if (!currentUser) {
        return location.href = "./dangnhap.html";
    }

    if (currentUser.balance < price) {

        return alert("Số dư không đủ. Vui lòng nạp thêm tiền.");

    }

    if (!confirm(
        `Đăng ký gói ${name} với giá ${money(price)}? Đây là giao dịch mô phỏng.`
    )) {
        return;
    }

    try {

        const next = {

            balance: currentUser.balance - price,

            dataPlan: name,

            dataUsed: 0,

            dataTotal: daily * 30,

            dataExpiry: new Date(
                Date.now() + 30 * 86400000
            ).toLocaleDateString("vi-VN")

        };

        await updateUser(currentUser.uid, next);

        currentUser = {
            ...currentUser,
            ...next
        };

        render(currentUser);

        alert(`Đăng ký gói ${name} mô phỏng thành công!`);

    } catch (e) {

        console.error(e);

        alert("Không thể cập nhật Firestore. Kiểm tra quyền truy cập database.");

    }

}
