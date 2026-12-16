import express, { type Request, type Response } from "express";
import cors from 'cors'
import cookieParser from 'cookie-parser'
import fileUpload from "express-fileupload";

import { dbConnected } from "./db/db";
import unifiedLogin from "./routes/auth/login";
import platformUserRoute from "./routes/PlatformUser/platformUserRoute";
import tenantRoute from "./routes/Tenant/tenantRoutes";
import { authenticate, requireMatchingTenantPath, requireTenantUser } from "./middlewares/authMiddleware/loginMiddelware";

const app = express();
const PORT = Number(process.env.PORT) || 8081;


app.use(express.json())
app.use(cookieParser())
app.use(fileUpload())
const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://192.168.1.8:5173']
app.use(cors({ origin: allowedOrigins, credentials: true }))

app.use('/api', platformUserRoute)
app.use('/api', unifiedLogin)
app.use('/api/tenant/:tenantId', authenticate, requireTenantUser, requireMatchingTenantPath, tenantRoute)
dbConnected().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
})

