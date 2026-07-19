const { login } = require("../services/loginServices");

const loginUser = async (req, res,next) => {
    try {
        const { username, password } = req.body;

        const { token } = await login(username, password);

        res.status(200).json({
            message: "Login Successful",
            token,
        });

    } catch (error) {

        next(error);
    }
};

module.exports = {
    loginUser,
};