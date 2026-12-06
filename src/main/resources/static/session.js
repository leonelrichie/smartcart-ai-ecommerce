// ========================================
// SMARTCART USER SESSION
// ========================================

function getLoggedInUser() {

    const storedUser =
        localStorage.getItem(
            "smartcartUser"
        );

    if (!storedUser) {
        return null;
    }

    try {

        return JSON.parse(
            storedUser
        );

    } catch (error) {

        console.error(
            "Invalid stored user:",
            error
        );

        localStorage.removeItem(
            "smartcartUser"
        );

        return null;
    }
}


// ========================================
// GET USER ID
// ========================================

function getCurrentUserId() {

    const user =
        getLoggedInUser();

    return user
        ? user.id
        : null;
}


// ========================================
// REQUIRE LOGIN
// ========================================

function requireLogin() {

    const user =
        getLoggedInUser();

    if (!user) {

        window.location.href =
            "/login.html";

        return null;
    }

    return user;
}


// ========================================
// LOGOUT
// ========================================

function logout() {

    localStorage.removeItem(
        "smartcartUser"
    );

    window.location.href =
        "/login.html";
}


// ========================================
// UPDATE HEADER
// ========================================

function updateAuthHeader() {

    const container =
        document.getElementById(
            "auth-nav"
        );

    if (!container) {
        return;
    }

    const user =
        getLoggedInUser();


    // NOT LOGGED IN

    if (!user) {

        container.innerHTML = `
            <a href="/login.html">
                Login
            </a>

            <a href="/register.html">
                Register
            </a>
        `;

        return;
    }


    // LOGGED IN

    container.innerHTML = `

        <span class="user-greeting">
            Hi, ${user.name}
        </span>

        <button
            class="logout-btn"
            onclick="logout()"
        >
            Logout
        </button>

    `;
}


// ========================================
// INITIALIZE HEADER
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    updateAuthHeader
);