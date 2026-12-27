
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const defaults = {
    accountType: "Trả trước",
    balance: 0,
    dataPlan: "Chưa đăng ký",
    dataUsed: 0,
    dataTotal: 0,
    dataExpiry: "---",
    points: 0,
    tier: "Hạng Thành Viên"
};

export function observeUser(callback) {
    return onAuthStateChanged(auth, async (fbUser) => {

        if (!fbUser) {
            callback(null);
            return;
        }

        const fallbackUser = {
            uid: fbUser.uid,
            email: fbUser.email || "",
            name: fbUser.displayName || "Người dùng",
            username: "",
            phone: "",
            ...defaults
        };

        const userRef = doc(db, "users", fbUser.uid);

        try {
            const snap = await getDoc(userRef);

            let data;

            if (snap.exists()) {
                data = snap.data();
            } else {
                data = fallbackUser;
                await setDoc(userRef, data);
            }

            callback({
                ...defaults,
                ...data,
                uid: fbUser.uid,
                email: fbUser.email || data.email || "",
                name: data.name || fbUser.displayName || "Người dùng"
            });

        } catch (error) {
            console.error("Lỗi tải Firestore:", error);

            callback(fallbackUser);
        }
    });
}

export async function updateUser(uid, values) {
    await updateDoc(doc(db, "users", uid), values);
}

export async function logoutUser() {
    await signOut(auth);
    location.href = "./dangnhap.html";
}
