const authService = require("../services/authService");

const register = async (req, res, next) => {
    try {
        await authService.register(req.body);
        res.status(201).json({ message: "Registration successful" });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { token, currency } = await authService.login(req.body.username, req.body.password);
        res.status(200).json({ message: "Login Successful", token, currency });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login };
