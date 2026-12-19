// login.js - Shows the error message after a failed owner login, and keeps
// the page to return to after logging in (the server checks it is local)

const params = new URLSearchParams(window.location.search);
if (params.get('error')) {
    document.getElementById('login-error').hidden = false;
}

const returnTo = params.get('return_to');
if (returnTo) {
    document.getElementById('return-to').value = returnTo;
}
