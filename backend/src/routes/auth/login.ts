import { Router } from "express";
import { isAuthenticated, login, logout } from "../../controllers/auth/unifiedLogin";
import { authenticate, requireMatchingTenantPath, requirePlatformUser, requireTenantUser } from "../../middlewares/authMiddleware/loginMiddelware";

const unifiedLogin = Router()

unifiedLogin.post('/auth/login', login)
unifiedLogin.get('/platform/auth/me', authenticate, requirePlatformUser, isAuthenticated)
unifiedLogin.post('/platform/logout', authenticate, requirePlatformUser, logout)
unifiedLogin.get('/tenant/:tenantId/auth/me', authenticate, requireTenantUser, requireMatchingTenantPath, isAuthenticated)
unifiedLogin.post('/tenant/:tenantId/logout', authenticate, requireTenantUser, requireMatchingTenantPath, logout)

export default unifiedLogin
