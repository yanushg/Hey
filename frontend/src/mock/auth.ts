export const auth = {
  isLoggedIn(): boolean {
    return localStorage.getItem("hey_auth") === "1";
  },
  login() {
    localStorage.setItem("hey_auth", "1");
  },
  logout() {
    localStorage.removeItem("hey_auth");
  },
};
