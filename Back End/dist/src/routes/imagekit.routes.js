"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imagekit_controller_js_1 = require("../controllers/imagekit.controller.js");
const router = (0, express_1.Router)();
router.get("/auth", imagekit_controller_js_1.getImageKitAuth);
exports.default = router;
