const { login } = require("../services/loginServices");

const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        const { token } = await login(username, password);

        res.status(200).json({
            message: "Login Successful",
            token,
        });

    } catch (error) {

        if (error.status === 400) {
            return res.status(400).json({
                field: error.field,
                message: error.message,
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

module.exports = {
    loginUser,
};