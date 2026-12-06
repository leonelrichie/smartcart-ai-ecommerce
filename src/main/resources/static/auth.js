// ========================================
// SMARTCART AUTHENTICATION
// ========================================


// ========================================
// SAVE LOGGED-IN USER
// ========================================

function saveLoggedInUser(user) {

    localStorage.setItem(
        "smartcartUser",
        JSON.stringify(user)
    );
}


// ========================================
// GET LOGGED-IN USER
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
            "Unable to read logged-in user:",
            error
        );

        localStorage.removeItem(
            "smartcartUser"
        );

        return null;
    }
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
// LOGIN
// ========================================

const loginForm =
    document.getElementById(
        "login-form"
    );


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const email =
                document
                    .getElementById(
                        "login-email"
                    )
                    .value
                    .trim();


            const password =
                document
                    .getElementById(
                        "login-password"
                    )
                    .value;


            const messageElement =
                document.getElementById(
                    "login-message"
                );


            messageElement.textContent =
                "Logging in...";

            messageElement.className =
                "auth-message";


            try {

                const response =
                    await fetch(
                        "/api/users/login",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                email,
                                password
                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to login"
                    );
                }


                saveLoggedInUser(
                    data
                );


                messageElement.textContent =
                    "Login successful!";

                messageElement.className =
                    "auth-message success";


                setTimeout(() => {

                    window.location.href =
                        "/";

                }, 500);


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                messageElement.textContent =
                    error.message;

                messageElement.className =
                    "auth-message error";
            }
        }
    );
}


// ========================================
// REGISTER
// ========================================

const registerForm =
    document.getElementById(
        "register-form"
    );


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const name =
                document
                    .getElementById(
                        "register-name"
                    )
                    .value
                    .trim();


            const email =
                document
                    .getElementById(
                        "register-email"
                    )
                    .value
                    .trim();


            const password =
                document
                    .getElementById(
                        "register-password"
                    )
                    .value;


            const messageElement =
                document.getElementById(
                    "register-message"
                );


            if (password.length < 6) {

                messageElement.textContent =
                    "Password must contain at least 6 characters.";

                messageElement.className =
                    "auth-message error";

                return;
            }


            messageElement.textContent =
                "Creating account...";

            messageElement.className =
                "auth-message";


            try {

                const response =
                    await fetch(
                        "/api/users/register",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                name,
                                email,
                                password
                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to create account"
                    );
                }


                saveLoggedInUser(
                    data
                );


                messageElement.textContent =
                    "Account created successfully!";

                messageElement.className =
                    "auth-message success";


                setTimeout(() => {

                    window.location.href =
                        "/";

                }, 500);


            } catch (error) {

                console.error(
                    "Registration error:",
                    error
                );


                messageElement.textContent =
                    error.message;

                messageElement.className =
                    "auth-message error";
            }
        }
    );
}


// ========================================
// REDIRECT IF ALREADY LOGGED IN
// ========================================

const currentUser =
    getLoggedInUser();


if (
    currentUser &&
    (
        window.location.pathname
            .endsWith("/login.html") ||
        window.location.pathname
            .endsWith("/register.html")
    )
) {

    console.log(
        "Already logged in as:",
        currentUser.name
    );
}