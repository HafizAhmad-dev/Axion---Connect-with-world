"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: "./.env" });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = __importDefault(require("http"));
const conversation_routes_js_1 = __importDefault(require("./src/routes/conversation.routes.js"));
const messages_routes_js_1 = __importDefault(require("./src/routes/messages.routes.js"));
const users_routes_js_1 = __importDefault(require("./src/routes/users.routes.js"));
const auth_routes_js_1 = __importDefault(require("./src/routes/auth.routes.js"));
const requests_route_js_1 = __importDefault(require("./src/routes/requests.route.js"));
const highlights_routes_js_1 = __importDefault(require("./src/routes/highlights.routes.js"));
const auth_middleware_js_1 = require("./src/middlewares/auth.middleware.js");
const imagekit_routes_js_1 = __importDefault(require("./src/routes/imagekit.routes.js"));
const friends_routes_js_1 = __importDefault(require("./src/routes/friends.routes.js"));
const profileUpdate_routes_js_1 = __importDefault(require("./src/routes/profileUpdate.routes.js"));
const db_conn_js_1 = __importDefault(require("./database/db.conn.js"));
const socket_js_1 = require("./src/socket/socket.js");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
(0, socket_js_1.initializeSocket)(server);
const baseURL = "/api/v1";
// CORS configuration
const allowedOrigins = [
    "https://axion-live.netlify.app",
    "http://192.168.100.6:5173",
    "http://localhost:5173",
    process.env.CLIENT_URL,
    process.env.FRONTEND_URL,
].filter((origin) => Boolean(origin));
const corsOptions = {
    origin(origin, callback) {
        // Allow requests without Origin (Postman, curl, etc.)
        if (!origin) {
            return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        console.warn(`Blocked CORS origin: ${origin}`);
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
};
// IMPORTANT: CORS must run before routes and body parsers.
app.use((0, cors_1.default)(corsOptions));
// Body parsers
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Routes
app.use(`${baseURL}/conversations`, conversation_routes_js_1.default);
app.use(`${baseURL}/messages`, messages_routes_js_1.default);
app.use(`${baseURL}/users`, users_routes_js_1.default);
app.use(`${baseURL}/auth`, auth_routes_js_1.default);
app.use(`${baseURL}/requests`, auth_middleware_js_1.authMiddleware, requests_route_js_1.default);
app.use(`${baseURL}/friends`, auth_middleware_js_1.authMiddleware, friends_routes_js_1.default);
app.use(`${baseURL}/highlights`, auth_middleware_js_1.authMiddleware, highlights_routes_js_1.default);
app.use(`${baseURL}/profile`, auth_middleware_js_1.authMiddleware, profileUpdate_routes_js_1.default);
app.use(`${baseURL}/imagekit`, auth_middleware_js_1.authMiddleware, imagekit_routes_js_1.default);
// Health check
app.get("/health", async (_req, res) => {
    const health = {
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        services: {
            server: "running",
            database: "unknown",
        },
    };
    try {
        await db_conn_js_1.default.query("SELECT 1");
        health.services.database = "connected";
        res.status(200).json(health);
    }
    catch (error) {
        console.error("Database health check failed:", error);
        health.services.database = "disconnected";
        health.status = "degraded";
        res.status(503).json(health);
    }
});
// Sentry test endpoint
app.get("/debug-sentry", (_req, _res, next) => {
    next(new Error("My first Sentry error!"));
});
// Me endpoint
app.get(`${baseURL}/me`, auth_middleware_js_1.authMiddleware, (req, res) => {
    res.json({
        msg: "Hello",
        user: req.user,
    });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "Resource not found",
        path: req.originalUrl,
    });
});
// Start server
const PORT = Number(process.env.PORT) || 5000;
server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
exports.default = app;
