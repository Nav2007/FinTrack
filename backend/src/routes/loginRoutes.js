const express=require("express")
const router=express.Router();
const {z}=require("zod")
const { loginUser } = require("../controllers/loginController");

const loginSchema=z.object({
    username:z.string().min(3,"Enter a valid username"),
    password:z.string().min(8,"Enter a valid password")
})
const validate = require('../middlewares/validate');

router.post(
    '/login',
    validate(loginSchema),
    loginUser
)